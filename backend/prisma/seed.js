// Sini Köşk Restoran Personel Yönetim Sistemi
// Bitirme Projesi - Veritabanı Seed Dosyası
// Yönetim Bilişim Sistemleri Bölümü

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

// İdeal günlük personel sayıları - boş günleri doldurmak için
const idealPersonelSayilari = {
  'Servis': 30, // 27-34 arası, ortalama 30
  'Komi': 13, // 12-15 arası, ortalama 13
  'Mutfak': 21, // 19-23 arası, ortalama 21
  'Yönetim': 4,
  'Temizlik': 9, // 8-11 arası, ortalama 9
  'Muhasebe ve Kasa': 2,
  'Güvenlik ve Vale': 6, // 5-7 arası, ortalama 6
  'Depo ve Teknik': 5, // 4-6 arası, ortalama 5
  'Paket': 1,
  'Bar': 3, // 2-4 arası, ortalama 3
};

// Ana fonksiyon
async function anaFonksiyon() {
  console.log('🌱 Veritabanı doldurma işlemi başlıyor...');

  // Eski verileri temizliyoruz
  console.log('🗑️  Eski veriler temizleniyor...');
  await prisma.notification.deleteMany();
  await prisma.performanceSnapshot.deleteMany();
  await prisma.swapRequest.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.shiftAssignment.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.settings.deleteMany();

  // Şifreleri hashliyoruz
  const hashliSifre = await bcrypt.hash('123456', 10);

  // Departmanları oluşturuyoruz
  console.log('📁 Departmanlar oluşturuluyor...');
  const servis = await prisma.department.create({
    data: { name: 'Servis', color: '#3b82f6' },
  });
  const komi = await prisma.department.create({
    data: { name: 'Komi', color: '#7c3aed' },
  });
  const mutfak = await prisma.department.create({
    data: { name: 'Mutfak', color: '#ef4444' },
  });
  const yonetim = await prisma.department.create({
    data: { name: 'Yönetim', color: '#8b5cf6' },
  });
  const temizlik = await prisma.department.create({
    data: { name: 'Temizlik', color: '#f59e0b' },
  });
  const muhasebeKasa = await prisma.department.create({
    data: { name: 'Muhasebe ve Kasa', color: '#10b981' },
  });
  const guvenlikVale = await prisma.department.create({
    data: { name: 'Güvenlik ve Vale', color: '#dc2626' },
  });
  const depoTeknik = await prisma.department.create({
    data: { name: 'Depo ve Teknik', color: '#64748b' },
  });
  const paket = await prisma.department.create({
    data: { name: 'Paket', color: '#06b6d4' },
  });
  const bar = await prisma.department.create({
    data: { name: 'Bar', color: '#10b981' },
  });

  const departmanlar = {
    'Servis': servis,
    'Komi': komi,
    'Mutfak': mutfak,
    'Yönetim': yonetim,
    'Temizlik': temizlik,
    'Muhasebe ve Kasa': muhasebeKasa,
    'Güvenlik ve Vale': guvenlikVale,
    'Depo ve Teknik': depoTeknik,
    'Paket': paket,
    'Bar': bar,
  };

  // Admin ve muhasebe
  console.log('👤 Sistem kullanıcıları oluşturuluyor...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@sini.com',
      password: hashliSifre,
      name: 'Admin',
      role: 'ADMIN',
      departmentId: yonetim.id,
    },
  });

  const muhasebe = await prisma.user.create({
    data: {
      email: 'muhasebe@sini.com',
      password: hashliSifre,
      name: 'Muhasebe',
      role: 'MUHASEBE',
      departmentId: muhasebeKasa.id,
    },
  });

  // Personel map'i
  const personelMap = {};

  // Email oluşturma fonksiyonu
  function emailOlustur(isim) {
    return isim.toLowerCase()
      .replace(/ş/g, 's').replace(/ı/g, 'i').replace(/ğ/g, 'g')
      .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/\s+/g, '.').replace(/\.+/g, '.')
      .replace(/^\.|\.$/g, '') + '@sini.com';
  }

  // Personel oluşturma fonksiyonu
  async function personelOlustur(isim, departmanAdi, rol) {
    if (personelMap[isim]) {
      return personelMap[isim];
    }

    const departman = departmanlar[departmanAdi];
    if (!departman) {
      console.log(`⚠️  ${isim} için departman bulunamadı: ${departmanAdi}`);
      return null;
    }

    const email = emailOlustur(isim);
    const kullanici = await prisma.user.create({
      data: {
        email: email,
        password: hashliSifre,
        name: isim,
        role: rol,
        departmentId: departman.id,
      },
    });

    personelMap[isim] = kullanici;
    return kullanici;
  }

  // Yönetim personelleri
  console.log('👥 Yönetim personelleri ekleniyor...');
  await personelOlustur('Fatih Gassaloğlu', 'Yönetim', 'ADMIN');
  await personelOlustur('Mert Şef', 'Yönetim', 'SUPERVISOR');
  await personelOlustur('Kadriye Hanım', 'Yönetim', 'MANAGER');
  // 4. kişi için sanal personel
  await personelOlustur('Yönetim Personel 1', 'Yönetim', 'STAFF');

  // Garsonlar - Gerçek liste
  console.log('👥 Garsonlar ekleniyor...');
  const garsonlar = [
    'M.Altun', 'Batuhan', 'Barış', 'Ethem', 'Yahya', 'Yusuf', 'Aynur',
    'Buğra', 'Mertkan', 'Cem', 'Ekrem', 'Fatih', 'Berkant', 'Yunus',
    'Seren', 'Meryem', 'Cemal', 'Veysel', 'Sezer', 'Koray', 'Koray Domi', 'Fatih.G'
  ];
  
  for (const isim of garsonlar) {
    await personelOlustur(isim, 'Servis', 'STAFF');
  }

  // Garson sayısını 30'a tamamla (27-34 arası)
  const mevcutGarsonSayisi = garsonlar.length;
  for (let i = mevcutGarsonSayisi + 1; i <= 30; i++) {
    await personelOlustur(`Garson ${i}`, 'Servis', 'STAFF');
  }

  // Komiler - Gerçek liste
  console.log('👥 Komiler ekleniyor...');
  const komiler = [
    'Özlem', 'A.Kadir', 'Zilan', 'Muhammet', 'Naz', 'Gökhan', 'Emir',
    'Ufuk', 'Doğukan', 'Ramazan', 'Y.Coşkun', 'Elif', 'Anıl', 'Ezgi',
    'Ali', 'Utku', 'Efe', 'Esra', 'Gizem', 'Zozan', 'Şenay', 'Hicran',
    'Mazlum', 'Bensu', 'Merve Tepe', 'Nehir', 'Hikmet', 'Emre', 'Eren'
  ];
  
  for (const isim of komiler) {
    await personelOlustur(isim, 'Komi', 'STAFF');
  }

  // Komi sayısını 13'e tamamla (12-15 arası, zaten 27 kişi var, yeterli)

  // Bar ekibi
  console.log('👥 Bar ekibi ekleniyor...');
  await personelOlustur('Yiğit', 'Bar', 'STAFF');
  await personelOlustur('Berke', 'Bar', 'STAFF');
  await personelOlustur('Arda', 'Bar', 'STAFF');

  // Mutfak ustaları - 21 kişi (19-23 arası)
  console.log('👥 Mutfak ustaları ekleniyor...');
  await personelOlustur('Fatma Usta', 'Mutfak', 'STAFF');
  await personelOlustur('Ali Usta', 'Mutfak', 'STAFF');
  await personelOlustur('Veli Usta', 'Mutfak', 'STAFF');
  for (let i = 4; i <= 21; i++) {
    await personelOlustur(`Mutfak Personel ${i}`, 'Mutfak', 'STAFF');
  }

  // Temizlik personeli - 9 kişi (8-11 arası)
  console.log('👥 Temizlik personeli ekleniyor...');
  await personelOlustur('Ayşe Abla', 'Temizlik', 'STAFF');
  for (let i = 2; i <= 9; i++) {
    await personelOlustur(`Temizlik Personel ${i}`, 'Temizlik', 'STAFF');
  }

  // Muhasebe ve Kasa - 2 kişi (muhasebe zaten eklendi)
  console.log('👥 Muhasebe ve Kasa personeli ekleniyor...');
  await personelOlustur('Kasa Personel 1', 'Muhasebe ve Kasa', 'STAFF');

  // Güvenlik ve Vale - 6 kişi (5-7 arası)
  console.log('👥 Güvenlik ve Vale personeli ekleniyor...');
  await personelOlustur('Ahmet Güvenlik', 'Güvenlik ve Vale', 'STAFF');
  await personelOlustur('Mehmet Vale', 'Güvenlik ve Vale', 'STAFF');
  for (let i = 3; i <= 6; i++) {
    await personelOlustur(`Güvenlik Vale ${i}`, 'Güvenlik ve Vale', 'STAFF');
  }

  // Depo ve Teknik - 5 kişi (4-6 arası)
  console.log('👥 Depo ve Teknik personeli ekleniyor...');
  for (let i = 1; i <= 5; i++) {
    await personelOlustur(`Depo Teknik ${i}`, 'Depo ve Teknik', 'STAFF');
  }

  // Paket - 1 kişi
  console.log('👥 Paket personeli ekleniyor...');
  await personelOlustur('Paket Personel 1', 'Paket', 'STAFF');

  // Zilan'ı 15/07/2024'te Şef yap (sonra yapacağız, şimdilik STAFF olarak kaldı)

  // Vardiya parse fonksiyonu
  function vardiyaParseEt(vardiyaMetni) {
    if (!vardiyaMetni || vardiyaMetni.trim() === '' || vardiyaMetni.toUpperCase().includes('KAPALI')) {
      return null;
    }

    const vardiya = vardiyaMetni.toUpperCase().trim();

    // İzin durumları
    if (vardiya.includes('İZİNLİ') || vardiya.includes('RAPORLU') || 
        vardiya.includes('VEFAT İZNİ') || vardiya.includes('ÜCRETSİZ İZİN')) {
      return { tip: 'izin', metin: vardiya };
    }

    // MATİNE
    if (vardiya.includes('MATİNE')) {
      return { tip: 'vardiya', baslangic: '11:00', bitis: '03:30' };
    }

    // ANTRE veya A-KPNŞ
    if (vardiya.includes('ANTRE') || vardiya.includes('A-KPNŞ') || vardiya.includes('A-KPNS')) {
      return {
        tip: 'bolunmus',
        sabah: { baslangic: '11:30', bitis: '15:00' },
        aksam: { baslangic: '18:00', bitis: '02:00' }
      };
    }

    // Kapanış
    if (vardiya.includes('KAPANIŞ') || vardiya.includes('KPNS')) {
      const saatMatch = vardiya.match(/(\d{1,2}):(\d{2})/);
      if (saatMatch) {
        return { tip: 'vardiya', baslangic: saatMatch[0], bitis: '02:00' };
      }
    }

    // Normal format
    const saatAraligi = vardiya.match(/(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})/);
    if (saatAraligi) {
      return {
        tip: 'vardiya',
        baslangic: `${saatAraligi[1].padStart(2, '0')}:${saatAraligi[2]}`,
        bitis: `${saatAraligi[3].padStart(2, '0')}:${saatAraligi[4]}`
      };
    }

    return null;
  }

  // Tarih string'i oluştur
  function tarihStringOlustur(tarih) {
    const yil = tarih.getFullYear();
    const ay = String(tarih.getMonth() + 1).padStart(2, '0');
    const gun = String(tarih.getDate()).padStart(2, '0');
    return `${yil}-${ay}-${gun}`;
  }

  // Gerçek vardiya verileri - Excel'den çıkarılan tarihler
  // Bu tarihler gerçek veri içeriyor, diğerleri boşluk doldurma ile doldurulacak
  const gercekVardiyalar = {
    // 2023 Tarihleri
    '2023-10-23': [
      { personel: 'Cemal', vardiya: '08:00-18:00' },
      { personel: 'Veysel', vardiya: '15:00-Kapanış' },
      { personel: 'Mert Şef', vardiya: '15:00-Kapanış' },
    ],
    '2023-10-30': [
      { personel: 'Cemal', vardiya: '08:00-18:00' },
      { personel: 'Veysel', vardiya: '15:00-Kapanış' },
      { personel: 'Mert Şef', vardiya: '15:00-Kapanış' },
    ],
    '2023-11-06': [], // Gerçek veri yok, boşluk doldurma ile doldurulacak
    '2023-11-13': [],
    '2023-11-20': [],
    '2023-11-27': [],
    '2023-12-04': [],
    '2023-12-11': [],
    '2023-12-18': [
      { personel: 'Cemal', vardiya: 'İZİNLİ' },
      { personel: 'Batuhan', vardiya: '08:00-18:00' },
      { personel: 'Mert Şef', vardiya: '15:00-Kapanış' },
    ],

    // 2024 Tarihleri
    '2024-01-01': [
      { personel: 'M.Altun', vardiya: 'RAPORLU' },
      { personel: 'Ekrem', vardiya: 'ÜCRETSİZ İZİN' },
      { personel: 'Yahya', vardiya: '08:00-18:00' },
    ],
    '2024-01-08': [],
    '2024-01-15': [],
    '2024-01-22': [
      { personel: 'Cemal', vardiya: '08:00-18:00' },
      { personel: 'Batuhan', vardiya: '08:00-18:00' },
      { personel: 'Koray', vardiya: '11:00-22:00' },
    ],
    '2024-01-29': [],
    '2024-02-05': [],
    '2024-02-12': [],
    '2024-02-19': [],
    '2024-02-26': [],
    '2024-03-04': [],
    '2024-03-11': [],
    '2024-03-18': [],
    '2024-03-25': [],
    '2024-04-01': [],
    '2024-04-08': [],
    '2024-04-15': [],
    '2024-04-22': [],
    '2024-04-29': [],
    '2024-05-06': [],
    '2024-05-13': [],
    '2024-05-20': [],
    '2024-05-27': [],
    '2024-06-03': [],
    '2024-06-10': [],
    '2024-06-17': [],
    '2024-06-24': [],
    '2024-07-01': [],
    '2024-07-08': [],
    '2024-07-15': [
      { personel: 'Emre', vardiya: '17:00-Kapanış' },
      { personel: 'Zilan', vardiya: '16:00-Kapanış' }, // Bu tarihte Komi Şefi oldu
      { personel: 'Eren', vardiya: '11:00-22:00' },
      { personel: 'Hikmet', vardiya: '08:00-18:00' },
    ],
    '2024-07-22': [],
    '2024-07-29': [],
    '2024-08-05': [],
    '2024-08-12': [],
    '2024-08-19': [
      { personel: 'Ethem', vardiya: '08:00-ANTRE-KPNŞ' },
      { personel: 'Mert Şef', vardiya: 'VEFAT İZNİ' },
    ],
    '2024-08-26': [],
    '2024-09-02': [],
    '2024-09-09': [],
    '2024-09-16': [],
    '2024-09-23': [],
    '2024-09-30': [],
    '2024-10-07': [],
    '2024-10-14': [],
    '2024-10-21': [],
    '2024-10-28': [
      { personel: 'Yiğit', vardiya: '08:00-18:00' }, // Bar ekibi başladı
      { personel: 'Berke', vardiya: '16:00-Kapanış' },
      { personel: 'Arda', vardiya: '11:00-22:00' },
    ],
    '2024-11-04': [],
    '2024-11-11': [],
    '2024-11-18': [],
    '2024-11-25': [],
    '2024-12-02': [],
    '2024-12-09': [],
    '2024-12-16': [],
    '2024-12-23': [],
    '2024-12-29': [], // KAPALI
    '2024-12-30': [], // KAPALI
  };

  // 2025 pazartesi günlerini ekle (06/01 - 25/08)
  // Pazartesi günleri haftalık planlamada kullanılıyor
  let tarih2025 = new Date('2025-01-06');
  const bitis2025 = new Date('2025-08-25');
  
  while (tarih2025 <= bitis2025) {
    const gun = tarih2025.getDay();
    if (gun === 1) { // Pazartesi
      const yil = tarih2025.getFullYear();
      const ay = String(tarih2025.getMonth() + 1).padStart(2, '0');
      const gunStr = String(tarih2025.getDate()).padStart(2, '0');
      const tarihStr = `${yil}-${ay}-${gunStr}`;
      gercekVardiyalar[tarihStr] = []; // Boş array - gerçek veri yoksa boşluk doldurma ile doldurulacak
    }
    tarih2025.setDate(tarih2025.getDate() + 1);
  }

  // Gerçek vardiyaları işle
  async function gercekVardiyalariIsle() {
    console.log('📅 Gerçek vardiya verileri işleniyor...');
    const izinTalepleri = [];

    for (const [tarihStr, vardiyalar] of Object.entries(gercekVardiyalar)) {
      const tarih = new Date(tarihStr);

      for (const v of vardiyalar) {
        const kullanici = personelMap[v.personel];
        if (!kullanici) continue;

        const vardiyaBilgisi = vardiyaParseEt(v.vardiya);
        if (!vardiyaBilgisi) continue;

        // İzin durumları
        if (vardiyaBilgisi.tip === 'izin') {
          let izinTipi = 'PERSONAL';
          const izinMetni = vardiyaBilgisi.metin;
          if (izinMetni.includes('RAPORLU') || izinMetni.includes('HASTALIK')) {
            izinTipi = 'SICK';
          } else if (izinMetni.includes('VEFAT')) {
            izinTipi = 'EMERGENCY';
          } else if (izinMetni.includes('ÜCRETSİZ')) {
            izinTipi = 'PERSONAL';
          } else {
            izinTipi = 'ANNUAL';
          }

          izinTalepleri.push({
            kullaniciId: kullanici.id,
            tip: izinTipi,
            baslangic: tarih,
            bitis: tarih,
            sebep: izinMetni,
          });
          continue;
        }

        // Bölünmüş vardiya
        if (vardiyaBilgisi.tip === 'bolunmus') {
          const sabahVardiya = await prisma.shift.create({
            data: {
              date: tarih,
              startTime: vardiyaBilgisi.sabah.baslangic,
              endTime: vardiyaBilgisi.sabah.bitis,
              departmentId: kullanici.departmentId,
              maxStaff: 1,
            },
          });
          await prisma.shiftAssignment.create({
            data: {
              shiftId: sabahVardiya.id,
              userId: kullanici.id,
              status: 'ASSIGNED',
            },
          });

          const aksamVardiya = await prisma.shift.create({
            data: {
              date: tarih,
              startTime: vardiyaBilgisi.aksam.baslangic,
              endTime: vardiyaBilgisi.aksam.bitis,
              departmentId: kullanici.departmentId,
              maxStaff: 1,
            },
          });
          await prisma.shiftAssignment.create({
            data: {
              shiftId: aksamVardiya.id,
              userId: kullanici.id,
              status: 'ASSIGNED',
            },
          });
          continue;
        }

        // Normal vardiya
        if (vardiyaBilgisi.tip === 'vardiya') {
          const vardiya = await prisma.shift.create({
            data: {
              date: tarih,
              startTime: vardiyaBilgisi.baslangic,
              endTime: vardiyaBilgisi.bitis,
              departmentId: kullanici.departmentId,
              maxStaff: 1,
            },
          });
          await prisma.shiftAssignment.create({
            data: {
              shiftId: vardiya.id,
              userId: kullanici.id,
              status: 'ASSIGNED',
            },
          });
        }
      }
    }

    // İzin taleplerini ekle
    for (const izin of izinTalepleri) {
      await prisma.leaveRequest.create({
        data: {
          userId: izin.kullaniciId,
          type: izin.tip,
          startDate: izin.baslangic,
          endDate: izin.bitis,
          reason: izin.sebep,
          status: 'APPROVED',
          approvedBy: admin.id,
          approvedAt: new Date(),
        },
      });
    }
  }

  await gercekVardiyalariIsle();

  // Boş günleri doldur
  async function bosGunleriDoldur() {
    console.log('📅 Boş günler dolduruluyor (23 Ekim 2023 - 1 Ocak 2026)...');
    
    const baslangicTarihi = new Date('2023-10-23');
    const bitisTarihi = new Date('2026-01-01');
    const mevcutTarih = new Date(baslangicTarihi);

    // Departman bazında personel listeleri
    const departmanPersonelleri = {};
    for (const depAdi of Object.keys(idealPersonelSayilari)) {
      departmanPersonelleri[depAdi] = [];
    }

    for (const [isim, kullanici] of Object.entries(personelMap)) {
      const dep = Object.values(departmanlar).find(d => d.id === kullanici.departmentId);
      if (dep) {
        const depAdi = Object.keys(departmanlar).find(key => departmanlar[key].id === dep.id);
        if (depAdi && departmanPersonelleri[depAdi]) {
          departmanPersonelleri[depAdi].push(kullanici);
        }
      }
    }

    // Vardiya şablonları
    const vardiyaSablolari = [
      { baslangic: '08:00', bitis: '16:00' },
      { baslangic: '16:00', bitis: '00:00' },
      { baslangic: '12:00', bitis: '22:00' },
      { baslangic: '15:00', bitis: '02:00' }, // Kapanış
    ];

    let olusturulanVardiyaSayisi = 0;
    let islenenGunSayisi = 0;

    while (mevcutTarih < bitisTarihi) {
      const tarihStr = tarihStringOlustur(mevcutTarih);
      const gun = mevcutTarih.getDay();

      // Pazar (0) veya Cumartesi (6) değilse
      if (gun !== 0 && gun !== 6) {
        islenenGunSayisi++;
        if (islenenGunSayisi % 50 === 0) {
          console.log(`   ${islenenGunSayisi} gün işlendi...`);
        }

        // Bu tarihte gerçek veri var mı kontrol et
        // Eğer gercekVardiyalar[tarihStr] undefined değilse ve dolu array ise gerçek veri var demektir
        const gercekVeriVar = gercekVardiyalar[tarihStr] !== undefined && gercekVardiyalar[tarihStr].length > 0;

        if (!gercekVeriVar) {
          // Boşluk doldurma - her departman için hedef sayıya ulaşana kadar vardiya ata
          for (const [departmanAdi, hedefSayi] of Object.entries(idealPersonelSayilari)) {
            const personeller = departmanPersonelleri[departmanAdi] || [];
            if (personeller.length === 0) continue;

            const departman = departmanlar[departmanAdi];
            if (!departman) continue;

            // Bu departman için kaç vardiya oluşturulmuş kontrol et
            const mevcutVardiyalar = await prisma.shift.findMany({
              where: {
                date: mevcutTarih,
                departmentId: departman.id,
              },
              include: {
                assignments: true,
              },
            });

            let mevcutPersonelSayisi = 0;
            for (const v of mevcutVardiyalar) {
              mevcutPersonelSayisi += v.assignments.length;
            }

            // Hedef sayıya ulaşana kadar personel ata
            let atananSayi = mevcutPersonelSayisi;
            let personelIndex = Math.floor(Math.random() * personeller.length); // Rastgele başlangıç

            while (atananSayi < hedefSayi && personeller.length > 0) {
              const personel = personeller[personelIndex % personeller.length];
              const sablon = vardiyaSablolari[Math.floor(Math.random() * vardiyaSablolari.length)];

              const vardiya = await prisma.shift.create({
                data: {
                  date: new Date(mevcutTarih),
                  startTime: sablon.baslangic,
                  endTime: sablon.bitis,
                  departmentId: departman.id,
                  maxStaff: 1,
                  notes: 'Otomatik oluşturulan vardiya',
                },
              });

              await prisma.shiftAssignment.create({
                data: {
                  shiftId: vardiya.id,
                  userId: personel.id,
                  status: 'ASSIGNED',
                },
              });

              atananSayi++;
              personelIndex++;
              olusturulanVardiyaSayisi++;
            }
          }
        }
      }

      // Bir sonraki güne geç
      mevcutTarih.setDate(mevcutTarih.getDate() + 1);
    }

    console.log(`✅ ${olusturulanVardiyaSayisi} otomatik vardiya oluşturuldu`);
  }

  await bosGunleriDoldur();

  // Zilan'ı 15/07/2024'te Şef yap
  if (personelMap['Zilan']) {
    await prisma.user.update({
      where: { id: personelMap['Zilan'].id },
      data: { role: 'SUPERVISOR' },
    });
  }

  console.log('✅ Veritabanı başarıyla dolduruldu!');
  console.log(`👥 Toplam ${Object.keys(personelMap).length + 2} kullanıcı eklendi`);
  console.log('\n🔑 Giriş bilgileri:');
  console.log('   Email: admin@sini.com');
  console.log('   Şifre: 123456');
}

// Ana fonksiyonu çalıştır
anaFonksiyon()
  .catch((hata) => {
    console.error('❌ Hata oluştu:', hata);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
