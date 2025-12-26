# 💻 Farklı Bilgisayarlarda Projeyi Çalıştırma

## ✅ Hangi İşletim Sistemlerinde Çalışır?

Projeniz şu işletim sistemlerinde çalışır:

### Windows ✅
- Windows 10
- Windows 11
- Windows Server

### macOS ✅
- macOS 10.15 (Catalina) ve üzeri
- Apple Silicon (M1, M2, M3) Mac'ler
- Intel Mac'ler

### Linux ✅
- Ubuntu
- Debian
- Fedora
- CentOS
- Ve diğer Linux dağıtımları

---

## 📋 Gereksinimler (Her İşletim Sistemi İçin)

### 1. Node.js (v18 veya üzeri)
- **Windows:** https://nodejs.org adresinden indirin
- **macOS:** https://nodejs.org adresinden indirin veya Homebrew ile: `brew install node`
- **Linux:** 
  ```bash
  # Ubuntu/Debian
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```

### 2. Docker Desktop
- **Windows:** https://www.docker.com/products/docker-desktop
- **macOS:** https://www.docker.com/products/docker-desktop
- **Linux:** 
  ```bash
  # Ubuntu/Debian
  sudo apt-get update
  sudo apt-get install docker.io
  sudo systemctl start docker
  sudo systemctl enable docker
  ```

### 3. Git (Opsiyonel - GitHub Desktop için)
- **Windows:** GitHub Desktop otomatik yükler
- **macOS:** GitHub Desktop otomatik yükler
- **Linux:** 
  ```bash
  sudo apt-get install git
  ```

---

## 🚀 Farklı Bilgisayarda Kurulum

### Adım 1: Projeyi İndirin

**GitHub Desktop ile:**
1. GitHub Desktop'u açın
2. **File** → **Clone repository** → **GitHub.com**
3. Repository'nizi seçin → **Clone**

**VEYA Komut Satırı ile:**
```bash
git clone https://github.com/KULLANICI-ADI/rwm-app.git
cd rwm-app
```

**VEYA ZIP Olarak:**
1. GitHub'da yeşil **"Code"** butonuna tıklayın
2. **"Download ZIP"** seçeneğini seçin
3. ZIP'i açın

### Adım 2: Docker'ı Başlatın

**Windows/macOS:**
- Docker Desktop'u açın

**Linux:**
```bash
sudo systemctl start docker
```

### Adım 3: Backend Kurulumu

```bash
cd backend

# .env dosyası oluşturun
# Windows (Notepad):
notepad .env

# macOS/Linux:
nano .env
# VEYA
vim .env

# .env içeriği:
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rwm_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=3001

# Kurulum
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

### Adım 4: Frontend Kurulumu (Yeni Terminal)

```bash
cd frontend

# .env dosyası oluşturun
# Windows (Notepad):
notepad .env

# macOS/Linux:
nano .env

# .env içeriği:
VITE_API_URL=http://localhost:3001

# Kurulum
npm install
npm run dev
```

### Adım 5: Tarayıcıda Açın

- `http://localhost:5173` adresine gidin

---

## 🔧 İşletim Sistemi Farklılıkları

### Windows
- Terminal: PowerShell veya Command Prompt
- Dosya yolu: `C:\Users\kullanici\rwm-app`
- Komutlar: `dir` (ls yerine), `cd` (aynı)

### macOS
- Terminal: Terminal.app veya iTerm2
- Dosya yolu: `/Users/kullanici/rwm-app`
- Komutlar: `ls`, `cd` (standart Unix komutları)

### Linux
- Terminal: GNOME Terminal, Konsole, vb.
- Dosya yolu: `/home/kullanici/rwm-app`
- Komutlar: `ls`, `cd` (standart Unix komutları)

---

## ⚠️ Önemli Notlar

### Docker
- Docker Desktop Windows ve macOS'ta kolay kurulur
- Linux'ta manuel kurulum gerekebilir
- Tüm işletim sistemlerinde aynı şekilde çalışır

### Node.js
- Tüm işletim sistemlerinde aynı şekilde çalışır
- Komutlar aynıdır (`npm install`, `npm run dev`, vb.)

### Portlar
- Backend: `3001` (tüm işletim sistemlerinde aynı)
- Frontend: `5173` (tüm işletim sistemlerinde aynı)

### Dosya Yolları
- Windows: `C:\Users\...` (ters slash `\`)
- macOS/Linux: `/Users/...` veya `/home/...` (düz slash `/`)
- Kod içinde bu farklılıklar otomatik halledilir

---

## 🐛 Sorun Giderme

### "npm: command not found"
- Node.js kurulu değil
- Çözüm: Node.js'i kurun (https://nodejs.org)

### "docker: command not found"
- Docker kurulu değil
- Çözüm: Docker Desktop'u kurun

### "Port already in use"
- Port zaten kullanılıyor
- Çözüm: `.env` dosyasında portu değiştirin

### "Permission denied" (Linux/macOS)
- İzin sorunu
- Çözüm: `sudo` kullanın veya izinleri düzeltin

---

## ✅ Kontrol Listesi

### Her İşletim Sistemi İçin:
- [ ] Node.js kurulu mu? (v18+)
- [ ] Docker kurulu mu?
- [ ] Git kurulu mu? (opsiyonel)
- [ ] Proje indirildi mi?
- [ ] `backend/.env` dosyası oluşturuldu mu?
- [ ] `frontend/.env` dosyası oluşturuldu mu?
- [ ] Docker çalışıyor mu?
- [ ] Backend çalışıyor mu? (port 3001)
- [ ] Frontend çalışıyor mu? (port 5173)
- [ ] Tarayıcıda açıldı mı?

---

## 🎯 Özet

**Evet, projeniz farklı bilgisayarlarda çalışır!**

- ✅ Windows PC'de çalışır
- ✅ Mac'te çalışır
- ✅ Linux PC'de çalışır
- ✅ Aynı kurulum adımları (sadece işletim sistemi farklı)

**Tek gereksinim:** Node.js ve Docker kurulu olmalı!

**Kolay gelsin!** 🚀




