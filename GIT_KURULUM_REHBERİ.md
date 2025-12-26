# Git Kurulum ve GitHub Bağlantı Rehberi

Bu rehber, Git'i yükleyip GitHub'a bağlanmanız için gerekli tüm adımları içerir.

## 1. Git Kurulumu

### Windows için Git İndirme

1. **Git'i İndirin:**
   - https://git-scm.com/download/win adresine gidin
   - İndirme otomatik başlar, veya "Download" butonuna tıklayın
   - İndirilen `.exe` dosyasını çalıştırın

2. **Kurulum Sırasında:**
   - **"Next"** butonlarına tıklayarak devam edin
   - Varsayılan ayarları kabul edebilirsiniz
   - **"Git from the command line and also from 3rd-party software"** seçeneğini seçin
   - **"Use the OpenSSL library"** seçeneğini seçin
   - **"Checkout Windows-style, commit Unix-style line endings"** seçeneğini seçin
   - **"Use Windows' default console window"** seçeneğini seçin
   - Kurulum tamamlandığında **"Finish"** butonuna tıklayın

3. **Kurulumu Doğrulayın:**
   - Yeni bir terminal/PowerShell penceresi açın
   - Şu komutu çalıştırın:
   ```bash
   git --version
   ```
   - Eğer Git versiyonu görünüyorsa (örn: `git version 2.42.0`), kurulum başarılıdır!

## 2. Git Yapılandırması

İlk kez Git kullanıyorsanız, kendinizi tanıtmanız gerekir:

```bash
# Adınızı ve email'inizi ayarlayın
git config --global user.name "Adınız Soyadınız"
git config --global user.email "email@example.com"

# Ayarları kontrol edin
git config --global --list
```

**Örnek:**
```bash
git config --global user.name "Ahmet Yılmaz"
git config --global user.email "ahmet@example.com"
```

## 3. GitHub Hesabı Oluşturma

1. **GitHub'a Kaydolun:**
   - https://github.com adresine gidin
   - "Sign up" butonuna tıklayın
   - Email, şifre ve kullanıcı adı girin
   - Email doğrulaması yapın

2. **GitHub'da Giriş Yapın:**
   - https://github.com/login adresine gidin
   - Email ve şifrenizle giriş yapın

## 4. GitHub'da Yeni Repository Oluşturma

1. **Repository Oluşturun:**
   - GitHub'da sağ üst köşedeki **"+"** butonuna tıklayın
   - **"New repository"** seçeneğini seçin

2. **Repository Ayarları:**
   - **Repository name:** `rwm-app` (veya istediğiniz isim)
   - **Description:** "BSAT PROTOTİP 1 - Restaurant Workforce Management"
   - **Public** veya **Private** seçin (Public = herkes görebilir, Private = sadece siz)
   - ⚠️ **"Initialize this repository with a README"** seçeneğini İŞARETLEMEYİN (zaten README var)
   - ⚠️ **"Add .gitignore"** seçeneğini İŞARETLEMEYİN (zaten .gitignore var)
   - **"Create repository"** butonuna tıklayın

3. **Repository URL'ini Kopyalayın:**
   - Oluşturulan repository sayfasında yeşil **"Code"** butonuna tıklayın
   - HTTPS URL'ini kopyalayın (örn: `https://github.com/kullanici-adi/rwm-app.git`)

## 5. Projeyi Git'e Bağlama

Proje dizininizde terminal açın ve şu komutları sırayla çalıştırın:

### Adım 1: Git'i Başlatın

```bash
# Proje dizininde (C:\Users\user\rwm-app)
git init
```

### Adım 2: Tüm Dosyaları Ekleyin

```bash
# Tüm dosyaları staging area'ya ekleyin
git add .
```

### Adım 3: İlk Commit'i Yapın

```bash
# İlk commit'i oluşturun
git commit -m "Initial commit: BSAT PROTOTİP 1 - Restaurant Workforce Management"
```

### Adım 4: GitHub Repository'sini Bağlayın

```bash
# GitHub repository URL'inizi buraya yapıştırın
git remote add origin https://github.com/KULLANICI-ADI/rwm-app.git
```

**Not:** `KULLANICI-ADI` kısmını kendi GitHub kullanıcı adınızla değiştirin!

### Adım 5: Main Branch'e Gönderin

```bash
# Branch adını main olarak ayarlayın
git branch -M main

# Dosyaları GitHub'a gönderin
git push -u origin main
```

**İlk push'ta GitHub giriş bilgileriniz istenebilir:**
- **Username:** GitHub kullanıcı adınız
- **Password:** GitHub şifreniz (veya Personal Access Token)

## 6. GitHub Şifre Sorunu (Personal Access Token)

Eğer şifre ile giriş yapamıyorsanız, Personal Access Token kullanmanız gerekir:

### Personal Access Token Oluşturma

1. GitHub'da sağ üst köşedeki profil resminize tıklayın
2. **"Settings"** seçeneğini seçin
3. Sol menüden **"Developer settings"** seçin
4. **"Personal access tokens"** → **"Tokens (classic)"** seçin
5. **"Generate new token"** → **"Generate new token (classic)"** seçin
6. **Note:** "rwm-app" yazın
7. **Expiration:** İstediğiniz süreyi seçin (örn: 90 days)
8. **Scopes:** `repo` seçeneğini işaretleyin
9. **"Generate token"** butonuna tıklayın
10. **Token'ı kopyalayın** (bir daha gösterilmeyecek!)

### Token ile Push Yapma

```bash
# Push yaparken şifre yerine token kullanın
git push -u origin main
# Username: GitHub kullanıcı adınız
# Password: Kopyaladığınız Personal Access Token
```

## 7. Bağlantıyı Kontrol Etme

```bash
# Remote repository'yi kontrol edin
git remote -v

# Son commit'leri kontrol edin
git log --oneline

# GitHub'da repository'nizi açıp dosyaların yüklendiğini kontrol edin
```

## 8. Yeni Değişiklikleri Gönderme

Projede değişiklik yaptıktan sonra:

```bash
# Değişiklikleri ekleyin
git add .

# Commit yapın
git commit -m "Değişiklik açıklaması"

# GitHub'a gönderin
git push
```

## 9. Sorun Giderme

### "fatal: not a git repository" hatası
```bash
# Proje dizininde olduğunuzdan emin olun
cd C:\Users\user\rwm-app
git init
```

### "remote origin already exists" hatası
```bash
# Mevcut remote'u silin
git remote remove origin

# Tekrar ekleyin
git remote add origin https://github.com/KULLANICI-ADI/rwm-app.git
```

### "failed to push" hatası
- GitHub giriş bilgilerinizi kontrol edin
- Personal Access Token kullanmayı deneyin
- İnternet bağlantınızı kontrol edin

### "authentication failed" hatası
- Personal Access Token oluşturun (yukarıdaki adımlara bakın)
- Token'ı şifre olarak kullanın

## 10. Hızlı Komut Özeti

```bash
# Git'i başlat
git init

# Dosyaları ekle
git add .

# Commit yap
git commit -m "Mesaj"

# GitHub'a bağla
git remote add origin https://github.com/KULLANICI-ADI/rwm-app.git

# Gönder
git push -u origin main

# Sonraki değişiklikler için
git add .
git commit -m "Yeni değişiklik"
git push
```

## Yardım

- Git dokümantasyonu: https://git-scm.com/doc
- GitHub dokümantasyonu: https://docs.github.com
- Git öğrenme: https://learngitbranching.js.org

