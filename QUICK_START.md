# Hızlı Başlangıç - Giriş Yapma Rehberi

## Adım 1: Veritabanını Başlat

Terminal/PowerShell'de proje klasörüne gidin:

```powershell
cd C:\Users\user\rwm-app
docker-compose up -d
```

## Adım 2: Backend'i Çalıştır

Yeni bir terminal açın ve backend klasörüne gidin:

```powershell
cd C:\Users\user\rwm-app\backend

# Bağımlılıkları yükle (ilk kez çalıştırıyorsanız)
npm install

# .env dosyası oluştur
copy .env.example .env

# .env dosyasını düzenleyin ve şunu ekleyin:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rwm_db?schema=public"
# JWT_SECRET="your-secret-key-123"
# PORT=3001

# Prisma client oluştur
npm run prisma:generate

# Veritabanı tablolarını oluştur
npm run prisma:migrate

# Örnek verileri yükle (kullanıcılar, departmanlar, vb.)
npm run prisma:seed

# Backend sunucusunu başlat
npm run dev
```

Backend `http://localhost:3001` adresinde çalışacak.

## Adım 3: Frontend'i Çalıştır

Yeni bir terminal açın ve frontend klasörüne gidin:

```powershell
cd C:\Users\user\rwm-app\frontend

# Bağımlılıkları yükle (ilk kez çalıştırıyorsanız)
npm install

# Frontend sunucusunu başlat
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışacak.

## Adım 4: Giriş Yap

Tarayıcınızda şu adrese gidin:
**http://localhost:5173**

Otomatik olarak login sayfasına yönlendirileceksiniz.

### Giriş Bilgileri:

**Admin Paneli için:**
- E-posta: `admin@rwm.com`
- Şifre: `password123`

**Personel Paneli için:**
- E-posta: `ahmet.yilmaz@rwm.com`
- Şifre: `password123`

## Sorun Giderme

### Veritabanı bağlantı hatası alıyorsanız:
1. Docker'ın çalıştığından emin olun: `docker ps`
2. .env dosyasındaki DATABASE_URL'in doğru olduğundan emin olun

### Port zaten kullanılıyor hatası:
- Backend için: .env dosyasında PORT'u değiştirin (örn: 3002)
- Frontend için: vite.config.ts'de port'u değiştirin

### npm install hataları:
- Node.js versiyonunuzun 18+ olduğundan emin olun
- `npm cache clean --force` çalıştırıp tekrar deneyin

