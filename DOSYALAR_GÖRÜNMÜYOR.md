# 🔧 GitHub Desktop: Frontend ve Backend Klasörleri Görünmüyor

## ❌ Sorun
GitHub Desktop'ta sol panelde `frontend` ve `backend` klasörleri görünmüyor.

## 🔍 Neden?
Dosyalar henüz Git'e eklenmemiş (staged) veya commit edilmemiş olabilir.

## ✅ Çözüm (Adım Adım)

### Adım 1: Repository Klasörünü Kontrol Edin

1. GitHub Desktop'ta **Repository** → **Show in Explorer**
2. Açılan klasörde şunlar görünmeli:
   - ✅ `backend/` klasörü
   - ✅ `frontend/` klasörü
   - ✅ `README.md` dosyası
   - ✅ `docker-compose.yml` dosyası

**Eğer bunlar görünmüyorsa:** Yanlış klasör seçilmiş! `C:\Users\user\rwm-app` olmalı.

### Adım 2: Tüm Dosyaları Git'e Ekleyin

**Yöntem 1: GitHub Desktop ile (ÖNERİLEN)**

1. GitHub Desktop'ta sol üstte **"Changes"** sekmesine tıklayın
2. Eğer dosyalar görünmüyorsa:
   - **Repository** → **Repository Settings** → **General**
   - **Local path** kontrol edin: `C:\Users\user\rwm-app` olmalı
3. Eğer hala görünmüyorsa, terminal kullanın (aşağıdaki Yöntem 2)

**Yöntem 2: Terminal ile (KESIN ÇÖZÜM)**

1. GitHub Desktop'ta **Repository** → **Open in Terminal** (veya **Open in Command Prompt**)
2. Şu komutları sırayla çalıştırın:

```bash
# Tüm dosyaları Git'e ekle
git add .

# Durumu kontrol et
git status
```

3. Artık GitHub Desktop'ta dosyalar görünmeli!

### Adım 3: Dosyaları Commit Edin

1. GitHub Desktop'ta sol panelde tüm dosyaları göreceksiniz
2. Alt kısımda **"Summary"** alanına: `Initial commit: BSAT PROTOTİP 1` yazın
3. **"Commit to main"** butonuna tıklayın
4. Artık dosyalar commit edildi!

### Adım 4: GitHub'a Yükleyin

1. **"Publish repository"** butonuna tıklayın
2. Ayarları yapın (private/public)
3. **"Publish repository"** butonuna tekrar tıklayın

---

## 🔄 Alternatif: Repository'yi Yeniden Oluşturun

Eğer yukarıdaki çözümler işe yaramazsa:

### ⚠️ ÖNEMLİ: Name Alanı Sorunu

GitHub Desktop'ta "Create a new repository" diyalogunda:
- **Name:** Bu alan repository adını belirler (GitHub'da görünecek isim)
- **Local path:** Bu alan repository'nin oluşturulacağı klasörü belirler

**SORUN:** Eğer Name alanına bir isim yazarsanız (örn: `bbb`), GitHub Desktop repository'yi `C:\Users\user\rwm-app\bbb` alt klasörüne oluşturur!

**ÇÖZÜM 1: Add Local Repository Kullanın (ÖNERİLEN)**

1. GitHub Desktop'ta **File** → **Close repository** (varsa)
2. **File** → **Add Local Repository**
3. **"Choose"** butonuna tıklayın
4. **`C:\Users\user\rwm-app`** klasörünü seçin (ANA KLASÖR!)
5. **"Add repository"** butonuna tıklayın
6. Artık tüm dosyalar görünmeli!

**ÇÖZÜM 2: New Repository ile (Dikkatli!)**

1. GitHub Desktop'ta **File** → **Close repository** (varsa)
2. **File** → **New repository**
3. **Name:** `bsat-prototip-1.1` (GitHub'da görünecek isim - istediğiniz isim)
4. **Local path:** `C:\Users\user\rwm-app` (ANA KLASÖR!)
5. ⚠️ **"Initialize this repository with a README"** seçeneğini İŞARETLEMEYİN
6. ⚠️ **Alt kısımda yazan yolu kontrol edin:** `C:\Users\user\rwm-app` olmalı, `C:\Users\user\rwm-app\bsat-prototip-1.1` OLMAMALI!
7. Eğer alt klasör oluşturuyorsa, **"Cancel"** yapın ve **ÇÖZÜM 1**'i kullanın
8. Eğer doğru klasörü gösteriyorsa, **"Create repository"** butonuna tıklayın

---

## ⚠️ Önemli Notlar

### .gitignore Kontrolü
`.gitignore` dosyası bazı dosyaları otomatik hariç tutar:
- `node_modules/` klasörleri (normal, bunlar eklenmemeli)
- `.env` dosyaları (normal, bunlar eklenmemeli)
- `dist/` veya `build/` klasörleri

Ama `backend/` ve `frontend/` klasörleri görünmeli!

### Kontrol Listesi
- [ ] Repository klasörü doğru mu? (`C:\Users\user\rwm-app`)
- [ ] Klasörde `backend/` ve `frontend/` var mı?
- [ ] `git add .` komutu çalıştırıldı mı?
- [ ] GitHub Desktop'ta "Changes" sekmesinde dosyalar görünüyor mu?

---

## ✅ Başarılı!

Artık `backend/` ve `frontend/` klasörleri görünüyorsa:
1. **"Commit to main"** butonuna tıklayın
2. **"Publish repository"** butonuna tıklayın
3. Projeniz GitHub'da! 🎉

