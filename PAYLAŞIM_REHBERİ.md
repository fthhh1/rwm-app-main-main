# Projeyi Arkadaşlarınızla Paylaşma Rehberi

Bu rehber, projenizi GitHub/GitLab üzerinden arkadaşlarınızla paylaşmanız için gerekli adımları içerir.

## 1. Git Repository Oluşturma

### GitHub'da Yeni Repository Oluşturun

1. GitHub'a giriş yapın: https://github.com
2. Sağ üst köşedeki "+" butonuna tıklayın → "New repository"
3. Repository adını girin: `rwm-app` (veya istediğiniz isim)
4. "Public" veya "Private" seçin
5. **"Initialize this repository with a README" seçeneğini İŞARETLEMEYİN** (zaten README var)
6. "Create repository" butonuna tıklayın

### Projeyi Git'e Ekleyin

Proje dizininde terminal açın ve şu komutları çalıştırın:

```bash
# Git'i başlatın (eğer daha önce yapmadıysanız)
git init

# Tüm dosyaları ekleyin
git add .

# İlk commit'i yapın
git commit -m "Initial commit: BSAT PROTOTİP 1 - Restaurant Workforce Management"

# GitHub repository'nizi ekleyin (URL'yi kendi repository'nizle değiştirin)
git remote add origin https://github.com/KULLANICI-ADI/rwm-app.git

# Main branch'e gönderin
git branch -M main
git push -u origin main
```

**Not:** `KULLANICI-ADI` kısmını kendi GitHub kullanıcı adınızla değiştirin.

## 2. Arkadaşlarınızın Projeyi İndirmesi

Arkadaşlarınız şu komutları çalıştırarak projeyi indirebilir:

```bash
# Repository'yi klonlayın
git clone https://github.com/KULLANICI-ADI/rwm-app.git
cd rwm-app
```

## 3. Gerekli Dosyaları Oluşturma

### Backend .env Dosyası

`backend` klasöründe `.env` dosyası oluşturun:

```bash
cd backend
```

`backend/.env` dosyasını oluşturup şu içeriği ekleyin:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rwm_db?schema=public"

# JWT Secret (güvenli bir random string kullanın)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Server Port
PORT=3001
```

### Frontend .env Dosyası

`frontend` klasöründe `.env` dosyası oluşturun:

```bash
cd ../frontend
```

`frontend/.env` dosyasını oluşturup şu içeriği ekleyin:

```env
# Backend API URL
VITE_API_URL=http://localhost:3001
```

## 4. Kurulum Adımları

Arkadaşlarınız şu adımları takip edebilir:

### Adım 1: Database Başlatma

```bash
# Proje ana dizininde
docker-compose up -d
```

### Adım 2: Backend Kurulumu

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

### Adım 3: Frontend Kurulumu

Yeni bir terminal penceresi açın:

```bash
cd frontend
npm install
npm run dev
```

### Adım 4: Giriş Yapma

Tarayıcıda `http://localhost:5173` adresine gidin.

**Admin Hesabı:**
- Email: `admin@rwm.com`
- Şifre: `password123`

## 5. Önemli Notlar

### Güvenlik

- **`.env` dosyaları asla Git'e commit edilmemeli** (`.gitignore`'da zaten var)
- **JWT_SECRET**'ı production'da mutlaka değiştirin
- **Database şifreleri**'ni asla paylaşmayın

### Commit Etmemeniz Gerekenler

- `node_modules/` klasörleri
- `.env` dosyaları
- `dist/` veya `build/` klasörleri
- `uploads/` klasörü (kullanıcı yüklenen dosyalar)
- Log dosyaları

### Yeni Değişiklikleri Paylaşma

Eğer projede değişiklik yaptıysanız:

```bash
git add .
git commit -m "Değişiklik açıklaması"
git push
```

Arkadaşlarınız güncellemeleri almak için:

```bash
git pull
```

## 6. Alternatif Paylaşım Yöntemleri

### ZIP Dosyası Olarak Paylaşma

Eğer Git kullanmak istemiyorsanız:

1. Proje klasörünü ZIP olarak sıkıştırın
2. `node_modules` klasörlerini silin (arkadaşlarınız `npm install` yapacak)
3. `.env` dosyalarını silin (arkadaşlarınız kendi oluşturacak)
4. ZIP dosyasını paylaşın

**Not:** Bu yöntem daha az pratik, Git kullanmanızı öneririz.

### Google Drive / Dropbox

1. Proje klasörünü sıkıştırın
2. `node_modules` ve `.env` dosyalarını hariç tutun
3. Google Drive veya Dropbox'a yükleyin
4. Paylaşım linkini arkadaşlarınıza gönderin

## 7. Sorun Giderme

### "Repository not found" hatası
- Repository URL'ini kontrol edin
- Repository'nin public olduğundan veya erişim izniniz olduğundan emin olun

### "Cannot connect to database" hatası
- Docker'ın çalıştığından emin olun: `docker ps`
- `.env` dosyasındaki `DATABASE_URL`'i kontrol edin

### "Module not found" hatası
- `npm install` komutunu tekrar çalıştırın
- `node_modules` klasörünü silip tekrar `npm install` yapın

## 8. Yardım

Daha fazla bilgi için:
- `README.md` - Genel proje dokümantasyonu
- `SETUP.md` - Detaylı kurulum rehberi
- GitHub Issues - Sorun bildirimi ve yardım

