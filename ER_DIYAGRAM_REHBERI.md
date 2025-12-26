# ER Diyagramı Oluşturma Rehberi

Bu projenin veritabanı ER (Entity-Relationship) diyagramını oluşturmak için birkaç yöntem var.

## Yöntem 1: Prisma ERD Generator (Önerilen)

### Adımlar:

1. **Paketi yükleyin:**
```bash
cd backend
npm install
```

2. **ER diyagramını oluşturun:**
```bash
npx prisma generate
```

Bu komut `backend/ER_DIAGRAM.md` dosyasını oluşturacak.

3. **Dosyayı görüntüleyin:**
- Markdown dosyasını herhangi bir markdown viewer'da açabilirsiniz
- VS Code'da Markdown Preview ile görüntüleyebilirsiniz
- GitHub'da otomatik olarak render edilir

## Yöntem 2: Prisma Studio (Görsel Veritabanı Yönetimi)

Prisma Studio, veritabanınızı görsel olarak yönetmenizi ve ilişkileri görmenizi sağlar:

```bash
cd backend
npm run prisma:studio
```

Bu komut `http://localhost:5555` adresinde bir web arayüzü açar.

## Yöntem 3: Online Araçlar

### dbdiagram.io

1. `backend/prisma/schema.prisma` dosyasını açın
2. https://dbdiagram.io adresine gidin
3. "Import from Prisma" seçeneğini kullanın
4. Schema dosyasını yapıştırın
5. Otomatik olarak ER diyagramı oluşturulur

### dbml.app

1. https://dbml.app adresine gidin
2. Prisma schema'yı DBML formatına çevirin
3. Görsel ER diyagramı oluşturun

## Yöntem 4: Manuel ER Diyagramı

Aşağıda projenin veritabanı yapısının özeti var:

### Modeller ve İlişkiler

```
User (Kullanıcı)
├── Department (Departman) - Many-to-One
├── UserSkill[] (Kullanıcı Yetenekleri) - One-to-Many
├── ShiftAssignment[] (Vardiya Atamaları) - One-to-Many
├── LeaveRequest[] (İzin Talepleri) - One-to-Many
├── SwapRequest[] (Vardiya Takası - Gönderen) - One-to-Many
├── SwapRequest[] (Vardiya Takası - Alıcı) - One-to-Many
├── Notification[] (Bildirimler) - One-to-Many
└── PerformanceSnapshot[] (Performans Anlık Görüntüleri) - One-to-Many

Department (Departman)
├── User[] (Kullanıcılar) - One-to-Many
└── Shift[] (Vardiyalar) - One-to-Many

Shift (Vardiya)
├── Department (Departman) - Many-to-One
├── ShiftAssignment[] (Vardiya Atamaları) - One-to-Many
├── SwapRequest[] (Hedef Vardiya) - One-to-Many
└── SwapRequest[] (Teklif Edilen Vardiya) - One-to-Many

ShiftAssignment (Vardiya Ataması)
├── Shift (Vardiya) - Many-to-One
└── User (Kullanıcı) - Many-to-One

LeaveRequest (İzin Talebi)
└── User (Kullanıcı) - Many-to-One

SwapRequest (Vardiya Takası)
├── User (İsteyen) - Many-to-One
├── User (Hedef Kullanıcı) - Many-to-One
├── Shift (Hedef Vardiya) - Many-to-One
└── Shift (Teklif Edilen Vardiya) - Many-to-One

Skill (Yetenek)
└── UserSkill[] (Kullanıcı Yetenekleri) - One-to-Many

UserSkill (Kullanıcı Yeteneği)
├── User (Kullanıcı) - Many-to-One
└── Skill (Yetenek) - Many-to-One

Notification (Bildirim)
└── User (Kullanıcı) - Many-to-One

Settings (Ayarlar)
└── (Global veya kullanıcı bazlı)

PerformanceSnapshot (Performans Anlık Görüntüsü)
└── User (Kullanıcı) - Many-to-One
```

## Hızlı Komutlar

```bash
# ER diyagramı oluştur
cd backend
npx prisma generate

# Prisma Studio'yu aç (görsel veritabanı yönetimi)
npm run prisma:studio

# Veritabanı şemasını görüntüle
npx prisma db pull
```

## Notlar

- ER diyagramı `backend/ER_DIAGRAM.md` dosyasında oluşturulur
- Prisma Studio ile canlı veritabanı verilerini görüntüleyebilirsiniz
- Online araçlar daha görsel ve paylaşılabilir diyagramlar oluşturur

