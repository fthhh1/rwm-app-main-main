# 🔧 GitHub Desktop Sorun Düzeltme: Sadece .gitattributes Görünüyor

## ❌ Sorun
GitHub Desktop'ta sadece `.gitattributes` dosyası görünüyor, diğer dosyalar görünmüyor.

Veya "The directory C:\Users\user\rwm-app\bsat-prototip-1 appears to be a Git repository" uyarısı görünüyor.

## 🔍 Neden?
GitHub Desktop yanlış klasörü açmış. `bsat-prototip-1` adlı bir alt klasörü repository olarak seçmiş, ama asıl proje `C:\Users\user\rwm-app` klasöründe.

Alt klasörde (`bsat-prototip-1`) zaten bir Git repository var, bu yüzden GitHub Desktop uyarı veriyor.

## ✅ Çözüm (3 Adım)

### ⚠️ UYARI: "The directory appears to be a Git repository" Mesajı Görüyorsanız

Eğer "Create a new repository" diyalogunda şu uyarıyı görüyorsanız:
> "The directory C:\Users\user\rwm-app\bsat-prototip-1 appears to be a Git repository. Would you like to add this repository instead?"

**YAPILACAKLAR:**
1. ❌ **"add this repository"** linkine TIKLAMAYIN (bu alt klasörü açar)
2. ✅ **Local path** alanının `C:\Users\user\rwm-app` olduğundan emin olun (ANA KLASÖR)
3. ✅ Uyarıyı görmezden gelin ve **"Create repository"** butonuna tıklayın
4. ✅ GitHub Desktop ana klasörde yeni bir repository oluşturacak

### Adım 1: Mevcut Repository'yi Kapatın

1. GitHub Desktop'ta **File** → **Close repository** (veya **File** → **Options** → **Sign out** - gerekirse)
2. Veya sol üstteki repository listesinden mevcut repository'yi kaldırın

### Adım 2: Doğru Klasörü Seçin

1. GitHub Desktop'ta **File** → **Add Local Repository**
2. **"Choose"** butonuna tıklayın
3. **`C:\Users\user\rwm-app`** klasörünü seçin (alt klasör değil, ana klasör!)
4. **"Add repository"** butonuna tıklayın

### Adım 3: Dosyaları Kontrol Edin

Artık sol panelde şunları görmelisiniz:
- ✅ `backend/` klasörü
- ✅ `frontend/` klasörü
- ✅ `README.md`
- ✅ `docker-compose.yml`
- ✅ `.gitignore`
- ✅ Tüm diğer dosyalar

---

## 🚀 Alternatif: Yeni Repository Oluşturun

Eğer yukarıdaki çözüm işe yaramazsa:

1. GitHub Desktop'ta **File** → **New repository**
2. **Repository ayarları:**
   - **Name:** `bsat-prototip-1`
   - **Description:** `BSAT PROTOTİP 1 - Restaurant Workforce Management`
   - **Local path:** `C:\Users\user\rwm-app` ⚠️ **ANA KLASÖRÜ SEÇİN, ALT KLASÖR DEĞİL!**
   - ⚠️ **"Initialize this repository with a README"** seçeneğini İŞARETLEMEYİN
   - **"Create repository"** butonuna tıklayın

3. Artık tüm dosyalar görünmeli!

---

## ⚠️ Önemli Notlar

### Doğru Klasör:
- ✅ `C:\Users\user\rwm-app` (ANA KLASÖR - DOĞRU)
- ❌ `C:\Users\user\rwm-app\bsat-prototip-1` (ALT KLASÖR - YANLIŞ)

### Kontrol:
GitHub Desktop'ta **Repository** → **Show in Explorer** yapın. Açılan klasörde şunlar görünmeli:
- `backend/` klasörü
- `frontend/` klasörü
- `README.md` dosyası
- `docker-compose.yml` dosyası

Eğer sadece `.gitattributes` görüyorsanız, yanlış klasördesiniz!

---

## 📋 Hızlı Kontrol Listesi

- [ ] GitHub Desktop açık
- [ ] Mevcut repository kapatıldı
- [ ] **File** → **Add Local Repository** yapıldı
- [ ] `C:\Users\user\rwm-app` (ANA KLASÖR) seçildi
- [ ] Sol panelde `backend/`, `frontend/`, `README.md` görünüyor
- [ ] Sadece `.gitattributes` değil, tüm dosyalar görünüyor

---

## ✅ Başarılı!

Artık tüm dosyalar görünüyorsa:
1. Alt kısımda **"Summary"** alanına: `Initial commit: BSAT PROTOTİP 1` yazın
2. **"Commit to main"** butonuna tıklayın
3. **"Publish repository"** butonuna tıklayın

🎉 **Hazır!**

