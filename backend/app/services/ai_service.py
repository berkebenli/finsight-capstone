def analyze_spending(description: str):
    """
    Dummy AI analysis for MVP.
    Returns random scores based on simple keywords.
    """
    description = description.lower()
    
    # Simple rule-based logic
    if "market" in description or "gıda" in description:
        nature = "essential"
        mood = "neutral"
    elif "kahve" in description or "starbucks" in description:
        nature = "impulsive"
        mood = "happy"
    elif "kira" in description or "fatura" in description:
        nature = "essential"
        mood = "stress"
    else:
        nature = "unknown"
        mood = "neutral"
        
    return {
        "score": 0.5, # Neutral sentiment
        "nature": nature,
        "mood": mood
    }
