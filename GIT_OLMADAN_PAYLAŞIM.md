# Git Olmadan Projeyi Paylaşma Rehberi

Git yüklemeden de projenizi GitHub'a yükleyebilirsiniz. İşte alternatif yöntemler:

## Yöntem 1: GitHub Desktop (ÖNERİLEN - En Kolay)

GitHub Desktop, Git'i otomatik yükler ve görsel arayüzle kullanmanızı sağlar.

### Adımlar:

1. **GitHub Desktop İndirin:**
   - https://desktop.github.com adresine gidin
   - "Download for Windows" butonuna tıklayın
   - İndirilen `.exe` dosyasını çalıştırın ve kurun

2. **GitHub Hesabınızla Giriş Yapın:**
   - GitHub Desktop'u açın
   - "Sign in to GitHub.com" butonuna tıklayın
   - GitHub kullanıcı adı ve şifrenizle giriş yapın

3. **Repository Oluşturun:**
   - "File" → "New repository" seçin
   - **Name:** `rwm-app`
   - **Local path:** `C:\Users\user\rwm-app` (proje dizininiz)
   - **"Initialize this repository with a README"** seçeneğini İŞARETLEMEYİN
   - "Create repository" butonuna tıklayın

4. **Dosyaları Yükleyin:**
   - Sol panelde değişiklikleri göreceksiniz
   - Alt kısımda "Summary" alanına: `Initial commit: BSAT PROTOTİP 1` yazın
   - "Commit to main" butonuna tıklayın
   - "Publish repository" butonuna tıklayın
   - "Keep this code private" seçeneğini istediğiniz gibi ayarlayın
   - "Publish repository" butonuna tıklayın

✅ **Hazır!** Projeniz GitHub'da!

## Yöntem 2: GitHub Web Arayüzü ile Dosya Yükleme

Git olmadan, GitHub web sitesi üzerinden dosyaları manuel yükleyebilirsiniz.

### Adımlar:

1. **GitHub'da Repository Oluşturun:**
   - https://github.com adresine gidin ve giriş yapın
   - Sağ üstteki **"+"** → **"New repository"**
   - Repository adı: `rwm-app`
   - **"Initialize with README"** seçeneğini İŞARETLEMEYİN
   - "Create repository" butonuna tıklayın

2. **Dosyaları ZIP Olarak Hazırlayın:**
   - Proje klasörünüzü (`C:\Users\user\rwm-app`) ZIP olarak sıkıştırın
   - **ÖNEMLİ:** ZIP'e şunları EKLEMEYİN:
     - `node_modules` klasörleri (backend ve frontend içinde)
     - `.env` dosyaları
     - `dist` veya `build` klasörleri
     - `uploads` klasörü

3. **GitHub'da Dosya Yükleyin:**
   - Repository sayfasında **"uploading an existing file"** linkine tıklayın
   - ZIP dosyanızı sürükleyip bırakın
   - **"Commit changes"** butonuna tıklayın

⚠️ **Not:** Bu yöntem çok yavaş ve pratik değil. Büyük projeler için önerilmez.

## Yöntem 3: ZIP Dosyası Olarak Paylaşma (GitHub Olmadan)

Eğer GitHub kullanmak istemiyorsanız, projeyi ZIP olarak paylaşabilirsiniz.

### Adımlar:

1. **Projeyi Hazırlayın:**
   - Proje klasörünüzü (`C:\Users\user\rwm-app`) ZIP olarak sıkıştırın
   - **ÖNEMLİ:** ZIP'e şunları EKLEMEYİN:
     - `node_modules` klasörleri
     - `.env` dosyaları
     - `dist` veya `build` klasörleri
     - `uploads` klasörü

2. **ZIP Dosyasını Paylaşın:**
   - Google Drive'a yükleyin ve paylaşım linki oluşturun
   - Veya Dropbox, WeTransfer gibi servisler kullanın
   - Veya email ile gönderin

3. **Arkadaşlarınızın Yapması Gerekenler:**
   - ZIP dosyasını indirip açsınlar
   - `npm install` komutlarını çalıştırsınlar
   - `.env` dosyalarını oluştursunlar

## Karşılaştırma

| Yöntem | Kolaylık | Hız | Önerilen |
|--------|----------|-----|----------|
| **GitHub Desktop** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ En İyi |
| **Git Komut Satırı** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ İyi |
| **Web Arayüzü** | ⭐⭐ | ⭐⭐ | ⚠️ Yavaş |
| **ZIP Paylaşımı** | ⭐⭐⭐ | ⭐⭐⭐ | ⚠️ GitHub yok |

## Öneri: GitHub Desktop Kullanın!

GitHub Desktop:
- ✅ Git'i otomatik yükler
- ✅ Görsel arayüz (komut satırı bilgisi gerekmez)
- ✅ Kolay kullanım
- ✅ Değişiklikleri takip eder
- ✅ Arkadaşlarınızla kolay paylaşım

## GitHub Desktop Kurulumu (Detaylı)

1. **İndirin:** https://desktop.github.com
2. **Kurun:** İndirilen `.exe` dosyasını çalıştırın
3. **Giriş Yapın:** GitHub hesabınızla
4. **Repository Oluşturun:**
   - File → New repository
   - Name: `rwm-app`
   - Local path: `C:\Users\user\rwm-app`
   - Create repository
5. **Yükleyin:**
   - Değişiklikleri görün
   - Commit mesajı yazın: `Initial commit`
   - "Commit to main" → "Publish repository"

**Hepsi bu kadar!** 🎉

## Sorun Giderme

### GitHub Desktop "Git not found" hatası
- GitHub Desktop Git'i otomatik yükler
- Eğer hata alırsanız, manuel Git kurulumu yapın (yukarıdaki rehbere bakın)

### Dosya çok büyük hatası
- `node_modules` klasörlerini ZIP'e eklemeyin
- `.gitignore` dosyası zaten bunları hariç tutuyor

### Upload çok yavaş
- GitHub Desktop kullanın (daha hızlı)
- Veya sadece değişen dosyaları yükleyin

