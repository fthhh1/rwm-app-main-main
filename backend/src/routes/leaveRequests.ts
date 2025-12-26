import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { autoAssignReplacement } from '../utils/autoReplacement';

const router = Router();

router.use(authenticate);

const createLeaveRequestSchema = z.object({
  type: z.enum(['ANNUAL', 'SICK', 'PERSONAL', 'EMERGENCY']),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)),
  reason: z.string().optional(),
});

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { status, userId, startDate, endDate } = req.query;

    const where: any = {};
    if (status) where.status = status as string;
    if (userId) where.userId = userId as string;
    if (startDate && endDate) {
      where.OR = [
        {
          startDate: { lte: new Date(endDate as string) },
          endDate: { gte: new Date(startDate as string) },
        },
      ];
    }

    // If not admin/manager, only show own requests
    if (!['ADMIN', 'MANAGER'].includes(req.user!.role)) {
      where.userId = req.user!.id;
    }

    const requests = await prisma.leaveRequest.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, department: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = createLeaveRequestSchema.parse(req.body);
    const request = await prisma.leaveRequest.create({
      data: {
        ...data,
        userId: req.user!.id,
        status: 'PENDING',
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, department: true },
        },
      },
    });

    // Notify admins
    const admins = await prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'MANAGER'] } },
    });

    await prisma.notification.createMany({
      data: admins.map((admin) => ({
        userId: admin.id,
        type: 'SYSTEM',
        title: 'Yeni İzin Talebi',
        message: `${req.user!.name} yeni bir izin talebi oluşturdu.`,
      })),
    });

    res.status(201).json(request);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id/approve', requireRole('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    // Önce mevcut talebi al
    const existingRequest = await prisma.leaveRequest.findUnique({
      where: { id: req.params.id },
      include: { user: true },
    });

    if (!existingRequest) {
      return res.status(404).json({ error: 'İzin talebi bulunamadı' });
    }

    // Zaten onaylanmışsa hata döndür
    if (existingRequest.status === 'APPROVED') {
      return res.status(400).json({ error: 'Bu izin talebi zaten onaylanmış' });
    }

    // İzin gün sayısını hesapla
    const startDate = new Date(existingRequest.startDate);
    const endDate = new Date(existingRequest.endDate);
    // Tarihleri yerel saat diliminde normalize et
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 çünkü başlangıç ve bitiş dahil

    console.log(`[LEAVE APPROVE] Request ID: ${req.params.id}, Type: ${existingRequest.type}`);
    console.log(`[LEAVE APPROVE] Start: ${startDate.toISOString()}, End: ${endDate.toISOString()}, Days: ${diffDays}`);

    // Yıllık izin ise bakiyeyi düş
    if (existingRequest.type === 'ANNUAL') {
      const user = await prisma.user.findUnique({
        where: { id: existingRequest.userId },
        select: { id: true, name: true, annualLeaveDays: true },
      });

      if (!user) {
        return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
      }

      console.log(`[LEAVE APPROVE] User: ${user.name}, Current balance: ${user.annualLeaveDays}, Requested: ${diffDays}`);

      // İzin hakkı bitmişse
      if (user.annualLeaveDays <= 0) {
        return res.status(400).json({ 
          error: `İzin hakkınız bitmiş. Kalan izin hakkınız: 0 gün` 
        });
      }

      // Yetersiz bakiye kontrolü
      if (user.annualLeaveDays < diffDays) {
        return res.status(400).json({ 
          error: `İzin hakkınız yetersiz. Kalan izin hakkınız: ${user.annualLeaveDays} gün, Talep ettiğiniz: ${diffDays} gün` 
        });
      }

      // Bakiyeyi güncelle - mutlaka düşür
      const currentBalance = user.annualLeaveDays || 14; // Eğer null ise default 14
      const newBalance = Math.max(0, currentBalance - diffDays); // Negatif olmasın
      
      console.log(`[LEAVE APPROVE] Current balance: ${currentBalance}, Requested days: ${diffDays}, New balance will be: ${newBalance}`);
      
      const updatedUser = await prisma.user.update({
        where: { id: existingRequest.userId },
        data: {
          annualLeaveDays: newBalance,
        },
        select: { id: true, name: true, annualLeaveDays: true },
      });

      console.log(`[LEAVE APPROVE] Balance updated successfully. Old: ${currentBalance}, New: ${updatedUser.annualLeaveDays}, Decremented: ${diffDays}`);
      
      // Güncellenmiş kullanıcıyı kontrol et
      const verifyUser = await prisma.user.findUnique({
        where: { id: existingRequest.userId },
        select: { id: true, annualLeaveDays: true },
      });
      console.log(`[LEAVE APPROVE] Verification - User balance in DB: ${verifyUser?.annualLeaveDays}`);
    }

    const request = await prisma.leaveRequest.update({
      where: { id: req.params.id },
      data: {
        status: 'APPROVED',
        approvedBy: req.user!.id,
        approvedAt: new Date(),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, annualLeaveDays: true },
        },
      },
    });

    console.log(`[LEAVE APPROVE] Request approved. User balance: ${request.user.annualLeaveDays}`);

    // İzin kullanan personelin vardiyalarını kaldır
    const leaveStartDate = new Date(existingRequest.startDate);
    const leaveEndDate = new Date(existingRequest.endDate);
    leaveStartDate.setHours(0, 0, 0, 0);
    leaveEndDate.setHours(23, 59, 59, 59);

    // İzin tarihleri arasındaki vardiya atamalarını bul ve kaldır
    const affectedAssignments = await prisma.shiftAssignment.findMany({
      where: {
        userId: existingRequest.userId,
        shift: {
          date: {
            gte: leaveStartDate,
            lte: leaveEndDate,
          },
        },
      },
      include: {
        shift: true,
      },
    });

    // Vardiya atamalarını kaldır
    for (const assignment of affectedAssignments) {
      await prisma.shiftAssignment.delete({
        where: { id: assignment.id },
      });
    }

    // Otomatik yerine adam atama
    const replacementResult = await autoAssignReplacement(
      req.params.id,
      existingRequest.userId,
      leaveStartDate,
      leaveEndDate
    );

    console.log(`[LEAVE APPROVE] Auto replacement result:`, replacementResult);

    // Notify user
    await prisma.notification.create({
      data: {
        userId: request.userId,
        type: 'LEAVE_APPROVED',
        title: 'İzin Talebi Onaylandı',
        message: `İzin talebiniz onaylandı: ${request.startDate.toLocaleDateString('tr-TR')} - ${request.endDate.toLocaleDateString('tr-TR')}${replacementResult.assignedUsers.length > 0 ? `. ${replacementResult.assignedUsers.length} personel yerinize atandı.` : ''}`,
      },
    });

    // Admin'e bildirim gönder (yerine adam atama sonucu)
    if (replacementResult.assignedUsers.length > 0) {
      const admins = await prisma.user.findMany({
        where: { role: { in: ['ADMIN', 'MANAGER'] } },
      });

      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.id,
          type: 'SYSTEM',
          title: 'Otomatik Yerine Adam Ataması',
          message: `${request.user.name} izin kullandığı için ${replacementResult.assignedUsers.length} personel otomatik olarak atandı: ${replacementResult.message}`,
        })),
      });
    }

    res.json({
      ...request,
      replacementResult,
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id/reject', requireRole('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const request = await prisma.leaveRequest.update({
      where: { id: req.params.id },
      data: {
        status: 'REJECTED',
        approvedBy: req.user!.id,
        approvedAt: new Date(),
      },
      include: {
        user: true,
      },
    });

    // Notify user
    await prisma.notification.create({
      data: {
        userId: request.userId,
        type: 'LEAVE_REJECTED',
        title: 'İzin Talebi Reddedildi',
        message: `İzin talebiniz reddedildi: ${request.startDate.toLocaleDateString('tr-TR')} - ${request.endDate.toLocaleDateString('tr-TR')}`,
      },
    });

    res.json(request);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// İzin bakiyesi endpoint'i
router.get('/balance/:userId', async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    
    // Sadece kendi bakiyesini veya admin/manager görebilir
    if (req.user!.id !== userId && !['ADMIN', 'MANAGER'].includes(req.user!.role)) {
      return res.status(403).json({ error: 'Yetkisiz erişim' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, annualLeaveDays: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    }

    // Bu yıl kullanılan yıllık izin günlerini hesapla
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59);

    const usedLeaves = await prisma.leaveRequest.findMany({
      where: {
        userId: userId,
        type: 'ANNUAL',
        status: 'APPROVED',
        startDate: { gte: startOfYear, lte: endOfYear },
      },
    });

    let usedDays = 0;
    usedLeaves.forEach((leave) => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      usedDays += diffDays;
    });

    // annualLeaveDays = kalan gün (onaylandıkça düşüyor)
    // totalDays = kalan + kullanılan = toplam hak
    // Eğer annualLeaveDays başlangıç değerinden (14) farklıysa, toplam hak = 14 olmalı
    // Ama eğer kullanılan günler varsa, toplam hak = kalan + kullanılan
    const remainingDays = user.annualLeaveDays;
    const DEFAULT_ANNUAL_LEAVE = 14; // Varsayılan yıllık izin hakkı
    const totalDays = usedDays > 0 ? remainingDays + usedDays : Math.max(remainingDays, DEFAULT_ANNUAL_LEAVE);
    
    console.log(`[LEAVE BALANCE] User: ${user.name}, Remaining: ${remainingDays}, Used: ${usedDays}, Total: ${totalDays}`);

    res.json({
      totalDays,
      usedDays,
      remainingDays,
      user: {
        id: user.id,
        name: user.name,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

