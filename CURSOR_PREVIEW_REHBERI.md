# 👁️ Cursor'da Görsel Önizleme Rehberi

## 🎯 Hızlı Çözüm: Simple Browser

### Adım 1: Simple Browser'ı Açın
1. Cursor'da **`Ctrl+Shift+P`** tuşlarına basın (Mac: `Cmd+Shift+P`)
2. **"Simple Browser: Show"** yazın ve Enter'a basın
3. Adres çubuğuna şunu yazın: **`http://localhost:5173`**

✅ Artık Cursor içinde sitenizi görebilirsiniz!

---

## 🔧 Alternatif: Live Preview Extension

### Adım 1: Extension Yükleyin
1. Cursor'da **`Ctrl+Shift+X`** tuşlarına basın (Extensions)
2. Arama kutusuna **"Live Preview"** yazın
3. **Microsoft'un "Live Preview"** extension'ını yükleyin

### Adım 2: Preview'u Açın
1. `frontend/src/App.tsx` dosyasına sağ tıklayın
2. **"Show Preview"** seçeneğini seçin
3. Veya **`Ctrl+Shift+V`** tuşlarına basın

---

## 📱 Split View ile Çalışma

1. **`Ctrl+\`** tuşlarına basın (pencereyi ikiye böl)
2. Sol panelde kod yazın
3. Sağ panelde Simple Browser'ı açın (`Ctrl+Shift+P` → "Simple Browser: Show")
4. Adres: `http://localhost:5173`

---

## 🌐 En Basit Yöntem: Harici Tarayıcı

1. Tarayıcıda **`http://localhost:5173`** açık olsun
2. Cursor'da kod yazarken tarayıcıda otomatik yenilenir (hot reload)
3. İki ekran varsa: Bir ekranda Cursor, diğerinde tarayıcı

---

## ⚡ Klavye Kısayolları

- **`Ctrl+Shift+P`** → Komut paleti
- **`Ctrl+\`** → Split view
- **`Ctrl+Shift+V`** → Live Preview (extension yüklüyse)

---

## 🎨 Önerilen Düzen

```
┌─────────────┬─────────────┐
│   Cursor    │   Browser   │
│   (Kod)     │  (Preview)  │
│             │             │
│  App.tsx    │ localhost   │
│  Shifts.tsx │   :5173     │
│             │             │
└─────────────┴─────────────┘
```

---

## ❓ Sorun Giderme

### Simple Browser açılmıyor?
- Backend ve frontend çalışıyor mu kontrol edin
- `http://localhost:5173` adresine tarayıcıdan erişebiliyor musunuz?

### Live Preview çalışmıyor?
- Extension yüklü mü kontrol edin
- `Ctrl+Shift+X` → "Live Preview" arayın

### Hot reload çalışmıyor?
- Frontend dev server çalışıyor mu? (`npm run dev`)
- Terminal'de hata var mı kontrol edin

---

## ✅ En İyi Yöntem

**Önerilen:** Simple Browser (`Ctrl+Shift+P` → "Simple Browser: Show")

Neden?
- ✅ Cursor içinde kalırsınız
- ✅ Kod ve preview yan yana
- ✅ Hızlı ve kolay
- ✅ Ek extension gerekmez



