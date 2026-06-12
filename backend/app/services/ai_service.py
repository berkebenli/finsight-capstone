import logging
import re
import time
from threading import Lock
from typing import Any, Literal

from pydantic import BaseModel, Field

from app.core.config import settings


logger = logging.getLogger(__name__)

BERT_MODEL_NAME = "savasy/bert-base-turkish-sentiment-cased"
CACHE_TTL_SECONDS = 600

LUXURY_WORDS = {
    "eğlence",
    "hediye",
    "kahve",
    "restoran",
    "sinema",
    "starbucks",
    "tatil",
    "yemek",
}
SHOPPING_WORDS = {
    "alışveriş",
    "ayakkabı",
    "çanta",
    "elbise",
    "kıyafet",
    "kozmetik",
    "parfüm",
}
URGENT_WORDS = {"borç", "fatura", "hastane", "ilaç", "kira", "tamir"}
NEGATIVE_WORDS = {"borç", "endişe", "hastane", "kötü", "mecbur", "stres", "üzgün"}
POSITIVE_WORDS = {"eğlence", "hediye", "iyi", "keyif", "mutlu", "tatil"}

_bert_pipeline: Any | None = None
_bert_pipeline_load_failed = False
_bert_pipeline_lock = Lock()
_gemini_client: Any | None = None
_gemini_client_lock = Lock()
_analysis_cache: dict[str, tuple[float, dict[str, Any]]] = {}
_analysis_cache_lock = Lock()


class GeminiAnalysis(BaseModel):
    sentiment_score: float = Field(ge=0.0, le=1.0)
    spending_nature: Literal[
        "essential",
        "impulsive",
        "goal_oriented",
        "unknown",
    ]
    mood_suggestion: Literal[
        "happy",
        "sad",
        "anxious",
        "neutral",
        "reward",
        "obligatory",
        "motivated",
    ]
    suggested_title: str | None = None
    suggested_amount: float | None = None
    suggested_category: str | None = None
    suggested_mood_tag: str | None = None


def _get_cached_analysis(cache_key: str) -> dict[str, Any] | None:
    with _analysis_cache_lock:
        cached = _analysis_cache.get(cache_key)
        if cached is None:
            return None

        created_at, result = cached
        if time.monotonic() - created_at > CACHE_TTL_SECONDS:
            del _analysis_cache[cache_key]
            return None

        return result.copy()


def _cache_analysis(cache_key: str, result: dict[str, Any]) -> None:
    with _analysis_cache_lock:
        _analysis_cache[cache_key] = (time.monotonic(), result.copy())


def _get_gemini_client() -> Any | None:
    global _gemini_client

    if not settings.GEMINI_API_KEY:
        return None
    if _gemini_client is not None:
        return _gemini_client

    with _gemini_client_lock:
        if _gemini_client is None:
            from google import genai

            _gemini_client = genai.Client(api_key=settings.GEMINI_API_KEY)

    return _gemini_client


def _analyze_with_gemini(
    text: str,
    category_names: list[str],
    mood_tag_names: list[str],
) -> dict[str, Any] | None:
    try:
        client = _get_gemini_client()
        if client is None:
            return None

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=(
                "Aşağıdaki Türkçe harcama açıklamasını analiz et. "
                "sentiment_score için 0 çok negatif, 0.5 nötr, 1 çok pozitif olsun. "
                "spending_nature yalnızca essential, impulsive, goal_oriented veya "
                "unknown olabilir. essential zorunlu ihtiyaçları, impulsive duygusal "
                "veya istek odaklı harcamaları, goal_oriented hedef/birikim odaklı "
                "işlemleri ifade eder. mood_suggestion yalnızca izin verilen "
                "değerlerden biri olsun. Metinden kısa bir işlem başlığı ve açıkça "
                "belirtilmişse tutarı çıkar. suggested_category yalnızca verilen "
                "kategori adlarından biri, suggested_mood_tag yalnızca verilen ruh "
                "hali etiketlerinden biri olabilir. Uygun eşleşme yoksa null kullan.\n\n"
                f"Kategoriler: {category_names}\n"
                f"Ruh hali etiketleri: {mood_tag_names}\n\n"
                f"Harcama açıklaması: {text}"
            ),
            config={
                "response_mime_type": "application/json",
                "response_schema": GeminiAnalysis,
                "temperature": 0.1,
            },
        )
        analysis = response.parsed
        if not isinstance(analysis, GeminiAnalysis):
            analysis = GeminiAnalysis.model_validate(analysis)

        suggested_amount = (
            analysis.suggested_amount
            if analysis.suggested_amount is not None and analysis.suggested_amount > 0
            else None
        )
        suggested_category = (
            analysis.suggested_category
            if analysis.suggested_category in category_names
            else None
        )
        suggested_mood_tag = (
            analysis.suggested_mood_tag
            if analysis.suggested_mood_tag in mood_tag_names
            else None
        )

        return {
            "score": round(analysis.sentiment_score, 2),
            "nature": analysis.spending_nature,
            "mood": analysis.mood_suggestion,
            "source": "gemini",
            "suggested_title": analysis.suggested_title,
            "suggested_amount": suggested_amount,
            "suggested_category": suggested_category,
            "suggested_mood_tag": suggested_mood_tag,
        }
    except Exception:
        logger.exception("Gemini analizi başarısız oldu; yerel analiz kullanılacak.")
        return None


def _get_bert_sentiment_pipeline() -> Any | None:
    global _bert_pipeline, _bert_pipeline_load_failed

    if _bert_pipeline is not None or _bert_pipeline_load_failed:
        return _bert_pipeline

    with _bert_pipeline_lock:
        if _bert_pipeline is not None or _bert_pipeline_load_failed:
            return _bert_pipeline

        try:
            from transformers import pipeline

            _bert_pipeline = pipeline(
                "sentiment-analysis",
                model=BERT_MODEL_NAME,
                tokenizer=BERT_MODEL_NAME,
            )
        except Exception:
            _bert_pipeline_load_failed = True
            logger.exception(
                "Duygu analizi modeli yüklenemedi; kural tabanlı analiz kullanılacak."
            )

    return _bert_pipeline


def _sentiment_score(text: str) -> float:
    sentiment_pipeline = _get_bert_sentiment_pipeline()

    if sentiment_pipeline is not None:
        try:
            result = sentiment_pipeline(text, truncation=True, max_length=512)[0]
            label = str(result["label"]).lower()
            confidence = float(result["score"])

            is_negative = "negative" in label or label in {"neg", "label_0"}
            return round(1.0 - confidence if is_negative else confidence, 2)
        except Exception:
            logger.exception(
                "Duygu analizi çalıştırılamadı; kural tabanlı analiz kullanılacak."
            )

    if any(word in text for word in NEGATIVE_WORDS):
        return 0.25
    if any(word in text for word in POSITIVE_WORDS):
        return 0.75
    return 0.5


def _extract_amount(text: str) -> float | None:
    match = re.search(
        r"(?<!\d)(\d{1,3}(?:[.\s]\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:tl|₺)",
        text,
        re.IGNORECASE,
    )
    if not match:
        return None

    normalized = match.group(1).replace(" ", "").replace(".", "").replace(",", ".")
    return float(normalized)


def _find_matching_name(text: str, names: list[str]) -> str | None:
    normalized_text = text.casefold()
    return next((name for name in names if name.casefold() in normalized_text), None)


def _analyze_locally(
    text: str,
    category_names: list[str],
    mood_tag_names: list[str],
) -> dict[str, Any]:
    score = _sentiment_score(text)
    nature = "unknown"
    mood = "neutral"

    if any(word in text for word in URGENT_WORDS):
        nature = "essential"
        mood = "anxious" if "hastane" in text or "borç" in text else "obligatory"
    elif any(word in text for word in LUXURY_WORDS | SHOPPING_WORDS):
        nature = "impulsive"
        if score < 0.4:
            mood = "sad"
        elif score > 0.6:
            mood = "happy"
        else:
            mood = "reward"
    elif score < 0.4:
        mood = "sad"
    elif score > 0.6:
        mood = "happy"

    return {
        "score": score,
        "nature": nature,
        "mood": mood,
        "source": "bert_rules",
        "suggested_title": text[:60].strip().capitalize(),
        "suggested_amount": _extract_amount(text),
        "suggested_category": _find_matching_name(text, category_names),
        "suggested_mood_tag": _find_matching_name(text, mood_tag_names),
    }


def analyze_spending(
    description: str,
    category_names: list[str] | None = None,
    mood_tag_names: list[str] | None = None,
) -> dict[str, Any]:
    text = description.strip().lower()
    categories = category_names or []
    mood_tags = mood_tag_names or []
    cache_key = f"{text}|{'|'.join(categories)}|{'|'.join(mood_tags)}"
    cached = _get_cached_analysis(cache_key)
    if cached is not None:
        return cached

    result = _analyze_with_gemini(text, categories, mood_tags) or _analyze_locally(
        text,
        categories,
        mood_tags,
    )
    _cache_analysis(cache_key, result)
    return result
