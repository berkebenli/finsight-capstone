from app.db.session import supabase
from app.schemas.user import UserCreate

# 1. Kullanıcıyı bulma (Gerekirse)
def get_user_by_email(email: str):
    # Supabase'de genellikle auth.get_user kullanılır ama 
    # özel bir tabloya bakmak istersen:
    return supabase.table("users").select("*").eq("email", email).execute()

# 2. Yeni Kullanıcı Oluştur (Kayıt Ol)
def create_user(user: UserCreate):
    # Supabase Auth şifreyi otomatik hashler ve güvenli saklar
    response = supabase.auth.sign_up({
        "email": user.email,
        "password": user.password,
        "options": {
            "data": {
                "full_name": user.full_name,
                "financial_profile_score": 50.0
            }
        }
    })
    return response

# 3. KULLANICI DOĞRULAMA (Giriş Yap)
def authenticate(email: str, password: str):
    # Supabase senin yerine e-postayı ve şifreyi kontrol eder
    # Doğruysa sana bir Access Token döner
    response = supabase.auth.sign_in_with_password({
        "email": email,
        "password": password
    })
    return response