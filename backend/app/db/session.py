import os
from dotenv import load_dotenv
from supabase import create_client, Client
from supabase.lib.client_options import SyncClientOptions

# .env dosyasındaki verileri yükler
load_dotenv()

# Ekran görüntündeki bilgilerden yola çıkarak
url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    raise ValueError("Supabase URL veya Key bulunamadı! .env dosyasını kontrol edin.")

supabase: Client = create_client(url, key)


def create_user_supabase_client(access_token: str) -> Client:
    options = SyncClientOptions(
        headers={
            "Authorization": f"Bearer {access_token}",
        }
    )
    return create_client(url, key, options)
