# 🚀 BSAT PROTOTİP 1 - Hızlı Paylaşım Rehberi

Bu rehber, projenizi arkadaşlarınızla **birebir çalışacak şekilde** paylaşmanız için en pratik yöntemleri içerir.

## ⚡ En Hızlı Yöntem: GitHub Desktop (ÖNERİLEN)

### 1. GitHub Desktop İndirin ve Kurun
- **İndirme:** https://desktop.github.com
- Windows için `.exe` dosyasını indirip kurun
- GitHub hesabınızla giriş yapın (yoksa https://github.com adresinden ücretsiz oluşturun)

### 2. Projeyi GitHub'a Yükleyin

1. **GitHub Desktop'u açın**
2. **File → New repository** seçin
3. **Ayarlar:**
   - **Name:** `bsat-prototip-1` (veya istediğiniz isim)
   - **Local path:** `C:\Users\user\rwm-app` (proje dizininiz)
   - ⚠️ **"Initialize this repository with a README"** seçeneğini İŞARETLEMEYİN
   - **"Create repository"** butonuna tıklayın

4. **Dosyaları Yükleyin:**
   - Sol panelde tüm dosyaları göreceksiniz
   - Alt kısımda **"Summary"** alanına: `Initial commit: BSAT PROTOTİP 1` yazın
   - **"Commit to main"** butonuna tıklayın
   - **"Publish repository"** butonuna tıklayın
   - **"Keep this code private"** seçeneğini istediğiniz gibi ayarlayın
   - **"Publish repository"** butonuna tekrar tıklayın

✅ **Hazır!** Projeniz GitHub'da!

### 3. Arkadaşlarınızın Yapması Gerekenler

Arkadaşlarınız şu adımları takip etsin:

#### Adım 1: Projeyi İndirin
```bash
# GitHub Desktop ile:
# File → Clone repository → GitHub.com sekmesi
# Repository'nizi seçin → Clone

# VEYA komut satırı ile:
git clone https://github.com/KULLANICI-ADI/bsat-prototip-1.git
cd bsat-prototip-1
```

#### Adım 2: Docker'ı Başlatın
```bash
# Docker Desktop'u açın (yoksa https://www.docker.com/products/docker-desktop indirin)
# Proje dizininde:
docker-compose up -d
```

#### Adım 3: Backend Kurulumu
```bash
cd backend

# .env dosyası oluşturun (yoksa)
# backend/.env dosyasını oluşturup şunu ekleyin:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rwm_db?schema=public"
# JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
# PORT=3001

npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

#### Adım 4: Frontend Kurulumu (Yeni Terminal)
```bash
cd frontend

# .env dosyası oluşturun (yoksa)
# frontend/.env dosyasını oluşturup şunu ekleyin:
# VITE_API_URL=http://localhost:3001

npm install
npm run dev
```

#### Adım 5: Tarayıcıda Açın
- `http://localhost:5173` adresine gidin

**Giriş Bilgileri:**
- **Admin:** `admin@rwm.com` / `password123`
- **Personel:** `staff@rwm.com` / `password123`
- **Muhasebe:** `muhasebe@rwm.com` / `password123`

---

## 📋 Alternatif Yöntem: Git Komut Satırı

Eğer Git komut satırını tercih ediyorsanız:

### 1. Git Kurulumu
- **İndirme:** https://git-scm.com/download/win
- Kurulum sırasında varsayılan ayarları kabul edin

### 2. Projeyi GitHub'a Yükleyin

```bash
# Proje dizininde (C:\Users\user\rwm-app)
git init
git add .
git commit -m "Initial commit: BSAT PROTOTİP 1"

# GitHub'da repository oluşturun (https://github.com/new)
# Sonra:
git remote add origin https://github.com/KULLANICI-ADI/bsat-prototip-1.git
git branch -M main
git push -u origin main
```

**Not:** İlk push'ta GitHub giriş bilgileriniz istenebilir. Şifre yerine **Personal Access Token** kullanmanız gerekebilir (ayarlar → Developer settings → Personal access tokens).

---

## 🔄 Yeni Değişiklikleri Paylaşma

### GitHub Desktop ile:
1. Değişiklikleri görün
2. Summary yazın: `Yeni özellik: İzin talebi animasyonları`
3. **"Commit to main"** → **"Push origin"**

### Komut Satırı ile:
```bash
git add .
git commit -m "Yeni özellik: İzin talebi animasyonları"
git push
```

### Arkadaşlarınız Güncellemeleri Alır:
```bash
git pull
```

---

## ⚠️ Önemli Notlar

### ❌ Git'e EKLENMEMESİ Gerekenler:
- `node_modules/` klasörleri (otomatik hariç)
- `.env` dosyaları (otomatik hariç)
- `dist/` veya `build/` klasörleri
- `uploads/` klasörü

**Not:** `.gitignore` dosyası zaten bunları otomatik hariç tutuyor.

### ✅ Herkesin Oluşturması Gereken Dosyalar:

**`backend/.env`:**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rwm_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=3001
```

**`frontend/.env`:**
```env
VITE_API_URL=http://localhost:3001
```

---

## 🐛 Sorun Giderme

### "Repository not found" hatası
- Repository URL'ini kontrol edin
- Repository'nin public olduğundan veya erişim izniniz olduğundan emin olun

### "Cannot connect to database" hatası
- Docker'ın çalıştığından emin olun: `docker ps`
- `.env` dosyasındaki `DATABASE_URL`'i kontrol edin

### "Module not found" hatası
- `npm install` komutunu tekrar çalıştırın
- `node_modules` klasörünü silip tekrar `npm install` yapın

### "Port already in use" hatası
- Backend: `PORT=3001` değiştirin (`.env` dosyasında)
- Frontend: Vite otomatik olarak başka port kullanır

---

## 📚 Detaylı Rehberler

Daha fazla bilgi için:
- `PAYLAŞIM_REHBERİ.md` - Detaylı paylaşım rehberi
- `GIT_KURULUM_REHBERİ.md` - Git kurulum ve yapılandırma
- `GIT_OLMADAN_PAYLAŞIM.md` - Git olmadan paylaşım yöntemleri
- `SETUP.md` - Detaylı kurulum rehberi
- `README.md` - Genel proje dokümantasyonu

---

## ✅ Hızlı Kontrol Listesi

### Sen (Proje Sahibi):
- [ ] GitHub Desktop kuruldu
- [ ] GitHub hesabı oluşturuldu
- [ ] Repository oluşturuldu ve yüklendi
- [ ] Arkadaşlarına repository linki gönderildi

### Arkadaşların:
- [ ] Docker Desktop kuruldu
- [ ] Node.js kuruldu (v18+)
- [ ] Proje klonlandı
- [ ] `backend/.env` dosyası oluşturuldu
- [ ] `frontend/.env` dosyası oluşturuldu
- [ ] `docker-compose up -d` çalıştırıldı
- [ ] Backend kurulumu tamamlandı (`npm install`, `prisma:generate`, `prisma:migrate`, `prisma:seed`)
- [ ] Frontend kurulumu tamamlandı (`npm install`)
- [ ] Backend çalışıyor (`npm run dev` - port 3001)
- [ ] Frontend çalışıyor (`npm run dev` - port 5173)
- [ ] Tarayıcıda `http://localhost:5173` açıldı
- [ ] Giriş yapıldı ve test edildi

---

## 🎉 Başarılı!

Artık projeniz arkadaşlarınızla paylaşıldı ve herkes birebir çalıştırabilir!

**İyi çalışmalar!** 🚀




