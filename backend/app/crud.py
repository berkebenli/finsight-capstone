from sqlalchemy.orm import Session
from app import models, schemas

# Kullanıcıyı E-posta ile bulma fonksiyonu
def get_user_by_email(db: Session, email: str):
    # models.User'a erişip e-posta kontrolü yapıyoruz
    return db.query(models.User).filter(models.User.email == email).first()

# Yeni Kullanıcı Oluşturma Fonksiyonu
def create_user(db: Session, user: schemas.UserCreate):
    # Şifreyi şimdilik basitçe 'fake' hashliyoruz (İleride buraya güvenlik ekleriz)
    fake_hashed_password = user.password + "notreallyhashed"
    
    # Veritabanı modeline verileri dolduruyoruz
    # Not: Eğer hata alırsan 'full_name' yerine 'name' yazmayı deneriz
    db_user = models.User(
        email=user.email, 
        hashed_password=fake_hashed_password,
        full_name=user.full_name 
    )
    
    db.add(db_user)      # Ekle
    db.commit()          # Kaydet
    db.refresh(db_user)  # Güncel halini al
    return db_user
    from sqlalchemy.orm import Session
from app import models, schemas

# 1. Kullanıcıyı E-posta ile bul
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

# 2. Yeni Kullanıcı Oluştur (Kayıt Ol)
def create_user(db: Session, user: schemas.UserCreate):
    # Şifreyi basitçe gizliyoruz (Fake hash)
    fake_hashed_password = user.password + "notreallyhashed"
    
    db_user = models.User(
        email=user.email, 
        hashed_password=fake_hashed_password,
        full_name=user.full_name 
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# 3. KULLANICI DOĞRULAMA (Giriş Yap) - YENİ EKLENDİ!
def authenticate(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user:
        return None
    # Şifre kontrolü (Kayıt olurken yaptığımız işlemin aynısını yapıp kıyaslıyoruz)
    if user.hashed_password != password + "notreallyhashed":
        return None
    return user