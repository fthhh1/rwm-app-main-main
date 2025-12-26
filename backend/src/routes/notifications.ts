import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { read, type } = req.query;

    const where: any = { userId: req.user!.id };
    if (read !== undefined) where.read = read === 'true';
    if (type) where.type = type as string;

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id/read', async (req: AuthRequest, res: Response) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id },
      data: { read: true },
    });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/mark-all-read', async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, read: false },
      data: { read: true },
    });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

const sendNotificationSchema = z.object({
  userIds: z.array(z.string()).optional(), // Seçili çalışanlar (boşsa tüm çalışanlara)
  title: z.string().min(1, 'Başlık gerekli'),
  message: z.string().min(1, 'Mesaj gerekli'),
  type: z.enum(['SYSTEM', 'LEAVE_APPROVED', 'LEAVE_REJECTED', 'SWAP_APPROVED', 'SWAP_REJECTED', 'SHIFT_ASSIGNED', 'SHIFT_CANCELLED']).default('SYSTEM'),
});

// Admin bildirim gönderme endpoint'i
router.post('/send', requireRole('ADMIN', 'MANAGER'), async (req: AuthRequest, res: Response) => {
  try {
    const data = sendNotificationSchema.parse(req.body);

    let targetUsers: any[] = [];

    if (data.userIds && data.userIds.length > 0) {
      // Seçili çalışanlara gönder
      targetUsers = await prisma.user.findMany({
        where: {
          id: { in: data.userIds },
          role: 'STAFF', // Sadece personel
        },
      });
    } else {
      // Tüm çalışanlara gönder
      targetUsers = await prisma.user.findMany({
        where: {
          role: 'STAFF',
        },
      });
    }

    if (targetUsers.length === 0) {
      return res.status(400).json({ error: 'Gönderilecek çalışan bulunamadı' });
    }

    // Bildirimleri oluştur
    const notifications = await prisma.notification.createMany({
      data: targetUsers.map((user) => ({
        userId: user.id,
        type: data.type,
        title: data.title,
        message: data.message,
      })),
    });

    res.json({
      success: true,
      sentCount: notifications.count,
      message: `${notifications.count} çalışana bildirim gönderildi`,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

