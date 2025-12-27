import os
from dotenv import load_dotenv
from supabase import create_client, Client

# .env dosyasındaki verileri yükler
load_dotenv()

# Ekran görüntündeki bilgilerden yola çıkarak
url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    raise ValueError("Supabase URL veya Key bulunamadı! .env dosyasını kontrol edin.")

supabase: Client = create_client(url, key)