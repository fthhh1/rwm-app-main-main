import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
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

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Departments
  const mutfak = await prisma.department.create({
    data: { name: 'Mutfak', color: '#ef4444' },
  });
  const servis = await prisma.department.create({
    data: { name: 'Servis', color: '#3b82f6' },
  });
  const bar = await prisma.department.create({
    data: { name: 'Bar', color: '#10b981' },
  });
  const temizlik = await prisma.department.create({
    data: { name: 'Temizlik', color: '#f59e0b' },
  });
  const yonetim = await prisma.department.create({
    data: { name: 'Yönetim', color: '#8b5cf6' },
  });
  const guvenlik = await prisma.department.create({
    data: { name: 'Güvenlik', color: '#dc2626' },
  });
  const kasiyer = await prisma.department.create({
    data: { name: 'Kasiyer', color: '#059669' },
  });
  const komi = await prisma.department.create({
    data: { name: 'Komi', color: '#7c3aed' },
  });
  const depo = await prisma.department.create({
    data: { name: 'Depo', color: '#64748b' },
  });
  const bulasikci = await prisma.department.create({
    data: { name: 'Bulaşıkçı', color: '#06b6d4' },
  });
  const vale = await prisma.department.create({
    data: { name: 'Vale', color: '#a855f7' },
  });
  const kasap = await prisma.department.create({
    data: { name: 'Kasap', color: '#dc2626' },
  });
  const camasir = await prisma.department.create({
    data: { name: 'Çamaşır', color: '#3b82f6' },
  });

  // Create Skills
  const skills = await Promise.all([
    prisma.skill.create({ data: { name: 'Mutfak Yönetimi', category: 'Operasyon' } }),
    prisma.skill.create({ data: { name: 'Müşteri Hizmetleri', category: 'Servis' } }),
    prisma.skill.create({ data: { name: 'Bar İşlemleri', category: 'Operasyon' } }),
    prisma.skill.create({ data: { name: 'Hızlı Servis', category: 'Servis' } }),
    prisma.skill.create({ data: { name: 'Takım Çalışması', category: 'Genel' } }),
  ]);

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@rwm.com',
      password: hashedPassword,
      name: 'Admin Kullanıcı',
      role: 'ADMIN',
      departmentId: yonetim.id,
    },
  });

  // Create Muhasebe User
  const muhasebe = await prisma.user.create({
    data: {
      email: 'muhasebe@rwm.com',
      password: hashedPassword,
      name: 'Muhasebe Kullanıcı',
      role: 'MUHASEBE',
      departmentId: yonetim.id,
    },
  });

  // Create Staff Users
  const staffUsers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'ahmet.yilmaz@rwm.com',
        password: hashedPassword,
        name: 'Ahmet Yılmaz',
        role: 'STAFF',
        departmentId: mutfak.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'fatih.gassaloglu@rwm.com',
        password: hashedPassword,
        name: 'Fatih Gassaloğlu',
        role: 'STAFF',
        departmentId: servis.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'altay.muradov@rwm.com',
        password: hashedPassword,
        name: 'Altay Muradov',
        role: 'STAFF',
        departmentId: servis.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'bilgin.yildiz@rwm.com',
        password: hashedPassword,
        name: 'Bilgin Yıldız',
        role: 'STAFF',
        departmentId: mutfak.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'eray.tanrikulu@rwm.com',
        password: hashedPassword,
        name: 'Eray Tanrıkulu',
        role: 'STAFF',
        departmentId: bar.id,
      },
    }),
    // Güvenlik Departmanı - 2 kişi
    prisma.user.create({
      data: {
        email: 'guvenlik1@rwm.com',
        password: hashedPassword,
        name: 'Mehmet Güvenlik',
        role: 'STAFF',
        departmentId: guvenlik.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'guvenlik2@rwm.com',
        password: hashedPassword,
        name: 'Ali Güvenlik',
        role: 'STAFF',
        departmentId: guvenlik.id,
      },
    }),
    // Kasiyer Departmanı - 2 kişi
    prisma.user.create({
      data: {
        email: 'kasiyer1@rwm.com',
        password: hashedPassword,
        name: 'Ayşe Kasiyer',
        role: 'STAFF',
        departmentId: kasiyer.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'kasiyer2@rwm.com',
        password: hashedPassword,
        name: 'Zeynep Kasiyer',
        role: 'STAFF',
        departmentId: kasiyer.id,
      },
    }),
    // Komi Departmanı - 5 kişi
    prisma.user.create({
      data: {
        email: 'komi1@rwm.com',
        password: hashedPassword,
        name: 'Can Komi',
        role: 'STAFF',
        departmentId: komi.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'komi2@rwm.com',
        password: hashedPassword,
        name: 'Burak Komi',
        role: 'STAFF',
        departmentId: komi.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'komi3@rwm.com',
        password: hashedPassword,
        name: 'Deniz Komi',
        role: 'STAFF',
        departmentId: komi.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'komi4@rwm.com',
        password: hashedPassword,
        name: 'Emre Komi',
        role: 'STAFF',
        departmentId: komi.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'komi5@rwm.com',
        password: hashedPassword,
        name: 'Furkan Komi',
        role: 'STAFF',
        departmentId: komi.id,
      },
    }),
    // Temizlik Departmanı - 2 kişi (çalışan yoktu)
    prisma.user.create({
      data: {
        email: 'temizlik1@rwm.com',
        password: hashedPassword,
        name: 'Ayşe Temizlik',
        role: 'STAFF',
        departmentId: temizlik.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'temizlik2@rwm.com',
        password: hashedPassword,
        name: 'Fatma Temizlik',
        role: 'STAFF',
        departmentId: temizlik.id,
      },
    }),
    // Depo Departmanı - 2 kişi (çalışan yoktu)
    prisma.user.create({
      data: {
        email: 'depo1@rwm.com',
        password: hashedPassword,
        name: 'Mehmet Depo',
        role: 'STAFF',
        departmentId: depo.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'depo2@rwm.com',
        password: hashedPassword,
        name: 'Ali Depo',
        role: 'STAFF',
        departmentId: depo.id,
      },
    }),
    // Bulaşıkçı Departmanı - 2 kişi (çalışan yoktu)
    prisma.user.create({
      data: {
        email: 'bulasikci1@rwm.com',
        password: hashedPassword,
        name: 'Hasan Bulaşıkçı',
        role: 'STAFF',
        departmentId: bulasikci.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'bulasikci2@rwm.com',
        password: hashedPassword,
        name: 'Hüseyin Bulaşıkçı',
        role: 'STAFF',
        departmentId: bulasikci.id,
      },
    }),
    // Vale Departmanı - 2 kişi (çalışan yoktu)
    prisma.user.create({
      data: {
        email: 'vale1@rwm.com',
        password: hashedPassword,
        name: 'Can Vale',
        role: 'STAFF',
        departmentId: vale.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'vale2@rwm.com',
        password: hashedPassword,
        name: 'Burak Vale',
        role: 'STAFF',
        departmentId: vale.id,
      },
    }),
    // Kasap Departmanı - 2 kişi (çalışan yoktu)
    prisma.user.create({
      data: {
        email: 'kasap1@rwm.com',
        password: hashedPassword,
        name: 'Osman Kasap',
        role: 'STAFF',
        departmentId: kasap.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'kasap2@rwm.com',
        password: hashedPassword,
        name: 'İbrahim Kasap',
        role: 'STAFF',
        departmentId: kasap.id,
      },
    }),
    // Çamaşır Departmanı - 2 kişi (çalışan yoktu)
    prisma.user.create({
      data: {
        email: 'camasir1@rwm.com',
        password: hashedPassword,
        name: 'Zeynep Çamaşır',
        role: 'STAFF',
        departmentId: camasir.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'camasir2@rwm.com',
        password: hashedPassword,
        name: 'Elif Çamaşır',
        role: 'STAFF',
        departmentId: camasir.id,
      },
    }),
    // Yeni çalışanlar - 15 kişi
    prisma.user.create({
      data: {
        email: 'omer.kaya@rwm.com',
        password: hashedPassword,
        name: 'Ömer Kaya',
        role: 'STAFF',
        departmentId: mutfak.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'selin.demir@rwm.com',
        password: hashedPassword,
        name: 'Selin Demir',
        role: 'STAFF',
        departmentId: servis.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'burak.arslan@rwm.com',
        password: hashedPassword,
        name: 'Burak Arslan',
        role: 'STAFF',
        departmentId: bar.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'melis.yildiz@rwm.com',
        password: hashedPassword,
        name: 'Melis Yıldız',
        role: 'STAFF',
        departmentId: servis.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'can.ozturk@rwm.com',
        password: hashedPassword,
        name: 'Can Öztürk',
        role: 'STAFF',
        departmentId: mutfak.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'aylin.celik@rwm.com',
        password: hashedPassword,
        name: 'Aylin Çelik',
        role: 'STAFF',
        departmentId: komi.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'emre.sahin@rwm.com',
        password: hashedPassword,
        name: 'Emre Şahin',
        role: 'STAFF',
        departmentId: guvenlik.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'defne.aksoy@rwm.com',
        password: hashedPassword,
        name: 'Defne Aksoy',
        role: 'STAFF',
        departmentId: kasiyer.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'kerem.yilmaz@rwm.com',
        password: hashedPassword,
        name: 'Kerem Yılmaz',
        role: 'STAFF',
        departmentId: temizlik.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'zeynep.aydin@rwm.com',
        password: hashedPassword,
        name: 'Zeynep Aydın',
        role: 'STAFF',
        departmentId: depo.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'alper.koc@rwm.com',
        password: hashedPassword,
        name: 'Alper Koç',
        role: 'STAFF',
        departmentId: bulasikci.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'sude.avci@rwm.com',
        password: hashedPassword,
        name: 'Sude Avcı',
        role: 'STAFF',
        departmentId: vale.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'onur.erdogan@rwm.com',
        password: hashedPassword,
        name: 'Onur Erdoğan',
        role: 'STAFF',
        departmentId: kasap.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'nazli.kurt@rwm.com',
        password: hashedPassword,
        name: 'Nazlı Kurt',
        role: 'STAFF',
        departmentId: camasir.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'berk.unal@rwm.com',
        password: hashedPassword,
        name: 'Berk Ünal',
        role: 'STAFF',
        departmentId: servis.id,
      },
    }),
    prisma.user.create({
      data: {
        email: 'dilara.kilic@rwm.com',
        password: hashedPassword,
        name: 'Dilara Kılıç',
        role: 'STAFF',
        departmentId: bar.id,
      },
    }),
  ]);

  // Assign Skills
  await prisma.userSkill.createMany({
    data: [
      { userId: staffUsers[0].id, skillId: skills[0].id, level: 5 }, // Ahmet Yılmaz
      { userId: staffUsers[0].id, skillId: skills[4].id, level: 4 },
      { userId: staffUsers[1].id, skillId: skills[1].id, level: 5 }, // Fatih Gassaloğlu
      { userId: staffUsers[1].id, skillId: skills[3].id, level: 5 },
      { userId: staffUsers[2].id, skillId: skills[2].id, level: 4 }, // Altay Muradov
      { userId: staffUsers[3].id, skillId: skills[0].id, level: 4 }, // Bilgin Yıldız
      { userId: staffUsers[4].id, skillId: skills[2].id, level: 4 }, // Eray Tanrıkulu
    ],
  });

  // Create Shifts (next 7 days)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const shifts = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    // Morning shift
    shifts.push(
      await prisma.shift.create({
        data: {
          date,
          startTime: '09:00',
          endTime: '17:00',
          departmentId: servis.id,
          maxStaff: 3,
        },
      })
    );

    // Evening shift
    shifts.push(
      await prisma.shift.create({
        data: {
          date,
          startTime: '17:00',
          endTime: '01:00',
          departmentId: servis.id,
          maxStaff: 4,
        },
      })
    );

    // Kitchen shifts
    shifts.push(
      await prisma.shift.create({
        data: {
          date,
          startTime: '10:00',
          endTime: '18:00',
          departmentId: mutfak.id,
          maxStaff: 2,
        },
      })
    );
  }

  // Assign staff to shifts
  await prisma.shiftAssignment.createMany({
    data: [
      { shiftId: shifts[0].id, userId: staffUsers[1].id, status: 'ASSIGNED' }, // Fatih Gassaloğlu
      { shiftId: shifts[0].id, userId: staffUsers[2].id, status: 'ASSIGNED' }, // Altay Muradov
      { shiftId: shifts[1].id, userId: staffUsers[1].id, status: 'ASSIGNED' }, // Fatih Gassaloğlu
      { shiftId: shifts[1].id, userId: staffUsers[2].id, status: 'ASSIGNED' }, // Altay Muradov
      { shiftId: shifts[2].id, userId: staffUsers[0].id, status: 'ASSIGNED' }, // Ahmet Yılmaz
      { shiftId: shifts[2].id, userId: staffUsers[3].id, status: 'ASSIGNED' }, // Bilgin Yıldız
      { shiftId: shifts[3].id, userId: staffUsers[1].id, status: 'ASSIGNED' }, // Fatih Gassaloğlu - For swap request target
    ],
  });

  // Create Leave Requests
  const leaveRequest1 = await prisma.leaveRequest.create({
    data: {
      userId: staffUsers[0].id,
      type: 'ANNUAL',
      startDate: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
      reason: 'Tatil planı',
      status: 'PENDING',
    },
  });

  const leaveRequest2 = await prisma.leaveRequest.create({
    data: {
      userId: staffUsers[1].id, // Fatih Gassaloğlu
      type: 'SICK',
      startDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
      reason: 'Hastalık',
      status: 'APPROVED',
      approvedBy: admin.id,
      approvedAt: new Date(),
    },
  });

  // Create Swap Request
  const swapRequest = await prisma.swapRequest.create({
    data: {
      requesterId: staffUsers[2].id, // Altay Muradov
      targetUserId: staffUsers[1].id, // Fatih Gassaloğlu - shifts[3]'ün sahibi
      targetShiftId: shifts[3].id,
      offeredShiftId: shifts[4].id,
      reason: 'Kişisel neden',
      status: 'PENDING',
    },
  });

  // Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: staffUsers[1].id,
        type: 'LEAVE_APPROVED',
        title: 'İzin Talebi Onaylandı',
        message: 'İzin talebiniz onaylandı.',
        read: false,
      },
      {
        userId: staffUsers[2].id,
        type: 'SWAP_APPROVED',
        title: 'Vardiya Takası Onaylandı',
        message: 'Vardiya takas talebiniz onaylandı.',
        read: false,
      },
      {
        userId: admin.id,
        type: 'SYSTEM',
        title: 'Yeni İzin Talebi',
        message: `${staffUsers[0].name} yeni bir izin talebi oluşturdu.`,
        read: false,
      },
    ],
  });

  // Create Performance Snapshots
  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  for (const user of staffUsers) {
    await prisma.performanceSnapshot.create({
      data: {
        userId: user.id,
        date: lastMonth,
        attendancePercent: 92 + Math.random() * 6,
        punctualityPercent: 95 + Math.random() * 3,
        hoursWorked: 160 + Math.random() * 20,
      },
    });
  }

  // Create Settings
  await prisma.settings.createMany({
    data: [
      { key: 'theme', value: 'light' },
      { key: 'notifications_email', value: 'true' },
      { key: 'notifications_push', value: 'true' },
      { key: 'notifications_inapp', value: 'true' },
    ],
  });

  console.log('✅ Seeding completed!');
  console.log('📧 Admin login: admin@rwm.com / password123');
  console.log('📧 Staff login: ahmet.yilmaz@rwm.com / password123');
  console.log('📧 Muhasebe login: muhasebe@rwm.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

