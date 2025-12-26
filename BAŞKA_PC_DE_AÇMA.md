# 🚀 Başka Bilgisayarda Projeyi Açma - Hızlı Rehber

## 📋 Önce Yapılacaklar (İlk Bilgisayarda)

### 1. Projeyi GitHub'a Yükleyin (Eğer yapmadıysanız)

**GitHub Desktop ile:**
1. GitHub Desktop'u açın
2. Repository'nizi seçin
3. Üst toolbar'dan **"Publish repository"** veya **"Push origin"** butonuna tıklayın
4. GitHub'da repository'nizin linkini kopyalayın

**VEYA ZIP Olarak Hazırlayın:**
1. Proje klasörünü ZIP'leyin
2. USB'ye kopyalayın veya bulut depolamaya yükleyin

---

## 💻 Yeni Bilgisayarda Kurulum

### Adım 1: Gereksinimleri Kurun

**1. Node.js Kurulumu:**
- https://nodejs.org adresine gidin
- **LTS** versiyonunu indirin (v18 veya üzeri)
- Kurulumu tamamlayın
- Terminal'de kontrol edin: `node --version`

**2. Docker Desktop Kurulumu:**
- https://www.docker.com/products/docker-desktop adresine gidin
- İşletim sisteminize uygun versiyonu indirin
- Kurulumu tamamlayın
- Docker Desktop'u açın ve çalıştığını doğrulayın

**3. Git (Opsiyonel - GitHub için):**
- GitHub Desktop: https://desktop.github.com
- VEYA Git: https://git-scm.com

---

### Adım 2: Projeyi İndirin

**GitHub'dan (Önerilen):**
```bash
# Terminal'de:
git clone https://github.com/KULLANICI-ADI/rwm-app.git
cd rwm-app
```

**VEYA GitHub Desktop ile:**
1. GitHub Desktop'u açın
2. **File** → **Clone repository**
3. GitHub.com'dan repository'nizi seçin
4. **Clone** butonuna tıklayın

**VEYA ZIP'ten:**
1. ZIP dosyasını indirin
2. ZIP'i açın
3. Klasöre gidin

---

### Adım 3: Docker'ı Başlatın

**Windows/macOS:**
- Docker Desktop'u açın (sistem tepsisinde çalışıyor olmalı)

**Linux:**
```bash
sudo systemctl start docker
```

**Kontrol:**
```bash
docker ps
```

---

### Adım 4: Veritabanını Başlatın

Proje klasöründe (root'ta):
```bash
# Windows PowerShell:
docker-compose up -d

# macOS/Linux:
docker-compose up -d
```

**Kontrol:**
```bash
docker ps
# rwm-postgres container'ı görünmeli
```

---

### Adım 5: Backend Kurulumu

**Terminal 1'de:**
```bash
cd backend

# .env dosyası oluşturun
# Windows: notepad .env
# macOS/Linux: nano .env

# .env içeriği:
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rwm_db?schema=public"
JWT_SECRET="dev-secret-change"
JWT_EXPIRES_IN="7d"
PORT=3001
```

**Kurulum:**
```bash
npm install
npm run prisma:generate
npx prisma db push
npx tsx prisma/seed.ts
```

**Backend'i Başlatın:**
```bash
npm run dev
```

✅ Backend çalışıyor: http://localhost:3001

---

### Adım 6: Frontend Kurulumu

**Yeni Terminal Açın (Terminal 2):**
```bash
cd frontend

# .env dosyası oluşturun
# Windows: notepad .env
# macOS/Linux: nano .env

# .env içeriği:
VITE_API_URL=http://localhost:3001
```

**Kurulum:**
```bash
npm install
```

**Frontend'i Başlatın:**
```bash
npm run dev
```

✅ Frontend çalışıyor: http://localhost:5173

---

### Adım 7: Tarayıcıda Açın

1. Tarayıcıda şu adrese gidin: **http://localhost:5173**
2. Login sayfası açılacak

**Giriş Bilgileri:**
- **Admin:** `admin@rwm.com` / `password123`
- **Personel:** `ahmet.yilmaz@rwm.com` / `password123`
- **Muhasebe:** `muhasebe@rwm.com` / `password123`

---

## ⚡ Hızlı Komutlar (Kopyala-Yapıştır)

### Windows PowerShell:
```powershell
# 1. Docker başlat
docker-compose up -d

# 2. Backend (Terminal 1)
cd backend
npm install
npm run prisma:generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev

# 3. Frontend (Terminal 2 - YENİ TERMİNAL)
cd frontend
npm install
npm run dev
```

### macOS/Linux:
```bash
# 1. Docker başlat
docker-compose up -d

# 2. Backend (Terminal 1)
cd backend
npm install
npm run prisma:generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev

# 3. Frontend (Terminal 2 - YENİ TERMİNAL)
cd frontend
npm install
npm run dev
```

---

## 🐛 Sorun Giderme

### "npm: command not found"
- **Çözüm:** Node.js kurulu değil. https://nodejs.org adresinden kurun.

### "docker: command not found"
- **Çözüm:** Docker Desktop kurulu değil veya çalışmıyor. Docker Desktop'u açın.

### "Port 3001 already in use"
- **Çözüm:** Başka bir uygulama portu kullanıyor. O uygulamayı kapatın.

### "Port 5173 already in use"
- **Çözüm:** Başka bir uygulama portu kullanıyor. O uygulamayı kapatın.

### "Cannot connect to database"
- **Çözüm:** Docker çalışmıyor. `docker-compose up -d` komutunu çalıştırın.

### "Module not found"
- **Çözüm:** `npm install` komutunu backend ve frontend klasörlerinde çalıştırın.

---

## ✅ Kontrol Listesi

- [ ] Node.js kurulu (v18+)
- [ ] Docker Desktop kurulu ve çalışıyor
- [ ] Proje indirildi
- [ ] `backend/.env` dosyası oluşturuldu
- [ ] `frontend/.env` dosyası oluşturuldu
- [ ] Docker container çalışıyor (`docker ps`)
- [ ] Backend çalışıyor (http://localhost:3001)
- [ ] Frontend çalışıyor (http://localhost:5173)
- [ ] Tarayıcıda login sayfası açılıyor

---

## 🎯 Özet

1. **Node.js + Docker kur** → https://nodejs.org + https://docker.com
2. **Projeyi indir** → GitHub'dan veya ZIP'ten
3. **Docker başlat** → `docker-compose up -d`
4. **Backend kur** → `cd backend` → `npm install` → `npm run dev`
5. **Frontend kur** → `cd frontend` → `npm install` → `npm run dev`
6. **Tarayıcıda aç** → http://localhost:5173

**Hepsi bu kadar!** 🚀

---

## 📞 Yardım Gerekirse

- Backend loglarına bakın (Terminal 1)
- Frontend loglarına bakın (Terminal 2)
- Docker loglarına bakın: `docker logs rwm-postgres`
- Port kontrolü: `netstat -ano | findstr ":3001"` (Windows) veya `lsof -i :3001` (macOS/Linux)

