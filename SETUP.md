# Hızlı Kurulum Rehberi

Bu rehber, projeyi ilk kez çalıştırmak için gerekli adımları içerir.

## Gereksinimler

- **Node.js** 18 veya üzeri
- **PostgreSQL** 14+ (veya Docker)
- **npm** veya **yarn**
- **Git** (projeyi indirmek için)

## Adım Adım Kurulum

### 1. Projeyi İndirin

```bash
git clone https://github.com/kullanici-adi/rwm-app.git
cd rwm-app
```

### 2. Docker ile Database Başlatın

```bash
docker-compose up -d
```

Bu komut PostgreSQL veritabanını Docker container'ında başlatır.

**Alternatif:** Eğer Docker kullanmıyorsanız, local PostgreSQL'de bir database oluşturun:
```sql
CREATE DATABASE rwm_db;
```

### 3. Backend Kurulumu

```bash
cd backend

# Bağımlılıkları yükleyin
npm install

# Environment dosyasını oluşturun
cp .env.example .env

# .env dosyasını düzenleyin
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rwm_db?schema=public"
# JWT_SECRET="your-secret-key-here"
# PORT=3001

# Prisma Client'ı oluşturun
npm run prisma:generate

# Database migration'ları çalıştırın
npm run prisma:migrate

# Seed data'yı yükleyin (test kullanıcıları ve veriler)
npm run prisma:seed

# Backend'i başlatın
npm run dev
```

Backend şimdi `http://localhost:3001` adresinde çalışıyor olmalı.

### 4. Frontend Kurulumu

Yeni bir terminal penceresi açın:

```bash
cd frontend

# Bağımlılıkları yükleyin
npm install

# Environment dosyasını oluşturun
cp .env.example .env

# .env dosyasını düzenleyin (genellikle değiştirmenize gerek yok)
# VITE_API_URL=http://localhost:3001

# Frontend'i başlatın
npm run dev
```

Frontend şimdi `http://localhost:5173` adresinde çalışıyor olmalı.

### 5. Giriş Yapın

Tarayıcıda `http://localhost:5173` adresine gidin.

**Admin Hesabı:**
- Email: `admin@rwm.com`
- Şifre: `password123`

**Personel Hesabı:**
- Email: `ahmet.yilmaz@rwm.com`
- Şifre: `password123`

## Sorun Giderme

### "Cannot connect to database" hatası
- Docker'ın çalıştığından emin olun: `docker ps`
- `.env` dosyasındaki `DATABASE_URL`'i kontrol edin
- PostgreSQL'in port 5432'de çalıştığından emin olun

### "Module not found" hatası
- `npm install` komutunu tekrar çalıştırın
- `node_modules` klasörünü silip tekrar `npm install` yapın

### Frontend API hatası
- Backend'in çalıştığından emin olun (`http://localhost:3001`)
- `frontend/.env` dosyasındaki `VITE_API_URL`'i kontrol edin
- Tarayıcı konsolunda hata mesajlarını kontrol edin

### Prisma hataları
- `npm run prisma:generate` komutunu çalıştırın
- `npm run prisma:migrate` komutunu çalıştırın
- Database'in çalıştığından emin olun

## Yardım

Sorun yaşıyorsanız:
1. README.md dosyasını kontrol edin
2. GitHub Issues'da benzer sorunları arayın
3. Yeni bir issue oluşturun

