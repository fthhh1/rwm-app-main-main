import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

const createShiftSchema = z.object({
  date: z.string().transform((str) => {
    // YYYY-MM-DD formatındaki tarihi yerel saat diliminde 00:00:00 olarak parse et
    const [year, month, day] = str.split('-').map(Number);
    return new Date(year, month - 1, day, 0, 0, 0, 0);
  }),
  startTime: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/),
  departmentId: z.string(),
  maxStaff: z.number().int().positive().default(1),
  notes: z.string().optional(),
});

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, departmentId, userId } = req.query;

    const where: any = {};
    if (startDate && endDate) {
      // Tarihleri yerel saat diliminde parse et
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      // End date'i günün sonuna ayarla (23:59:59.999)
      end.setHours(23, 59, 59, 999);
      where.date = {
        gte: start,
        lte: end,
      };
    }
    if (departmentId) where.departmentId = departmentId as string;
    if (userId) {
      where.assignments = {
        some: { userId: userId as string },
      };
      console.log('Filtering shifts for userId:', userId);
    }

    const shifts = await prisma.shift.findMany({
      where,
      include: {
        department: true,
        assignments: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    if (userId) {
      console.log(`Found ${shifts.length} shifts for userId ${userId}`);
      shifts.forEach((shift) => {
        console.log(`Shift ${shift.id}: ${shift.assignments.length} assignments`);
      });
    }

    res.json(shifts);
  } catch (error) {
    console.error('Error fetching shifts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = createShiftSchema.parse(req.body);
    const shift = await prisma.shift.create({
      data,
      include: {
        department: true,
        assignments: true,
      },
    });
    res.status(201).json(shift);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const updateData: any = {};
    if (req.body.date) {
      // YYYY-MM-DD formatındaki tarihi yerel saat diliminde 00:00:00 olarak parse et
      const dateStr = typeof req.body.date === 'string' ? req.body.date : req.body.date.toISOString().split('T')[0];
      const [year, month, day] = dateStr.split('-').map(Number);
      updateData.date = new Date(year, month - 1, day, 0, 0, 0, 0);
    }
    if (req.body.startTime) updateData.startTime = req.body.startTime;
    if (req.body.endTime) updateData.endTime = req.body.endTime;
    if (req.body.departmentId) updateData.departmentId = req.body.departmentId;
    if (req.body.maxStaff !== undefined) updateData.maxStaff = parseInt(req.body.maxStaff.toString());
    if (req.body.notes !== undefined) updateData.notes = req.body.notes;

    const shift = await prisma.shift.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        department: true,
        assignments: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    res.json(shift);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/:id/assign', async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.body;
    const shiftId = req.params.id;

    console.log(`Assigning userId ${userId} to shift ${shiftId}`);

    const shift = await prisma.shift.findUnique({
      where: { id: shiftId },
      include: { assignments: true },
    });

    if (!shift) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    if (shift.assignments.length >= shift.maxStaff) {
      return res.status(400).json({ error: 'Shift is full' });
    }

    const assignment = await prisma.shiftAssignment.create({
      data: {
        shiftId,
        userId,
        status: 'ASSIGNED',
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    console.log(`Assignment created: ${assignment.id} for user ${userId}`);

    // Create notification
    await prisma.notification.create({
      data: {
        userId,
        type: 'SHIFT_ASSIGNED',
        title: 'Yeni Vardiya Atandı',
        message: `Size yeni bir vardiya atandı: ${shift.date.toLocaleDateString('tr-TR')} ${shift.startTime}-${shift.endTime}`,
      },
    });

    console.log(`Notification created for user ${userId}`);

    res.status(201).json(assignment);
  } catch (error) {
    console.error('Error assigning shift:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id/assign/:assignmentId', async (req: AuthRequest, res: Response) => {
  try {
    await prisma.shiftAssignment.delete({
      where: { id: req.params.assignmentId },
    });
    res.json({ message: 'Assignment removed' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const shiftId = req.params.id;
    const deleteWeekly = req.query.deleteWeekly === 'true';

    // Silinecek vardiyayı bul
    const shiftToDelete = await prisma.shift.findUnique({
      where: { id: shiftId },
    });

    if (!shiftToDelete) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    let deletedCount = 0;

    if (deleteWeekly) {
      // Haftalık silme: Aynı departman, saat ve haftanın gününe sahip tüm gelecek vardiyaları bul
      const shiftDate = new Date(shiftToDelete.date);
      const dayOfWeek = shiftDate.getDay(); // 0 = Pazar, 1 = Pazartesi, vb.

      // Gelecek vardiyaları bul (bugünden itibaren)
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Aynı departman, saat ve haftanın gününe sahip tüm vardiyaları bul
      const allShifts = await prisma.shift.findMany({
        where: {
          departmentId: shiftToDelete.departmentId,
          startTime: shiftToDelete.startTime,
          endTime: shiftToDelete.endTime,
          date: {
            gte: today, // Bugünden itibaren
          },
        },
      });

      // Aynı haftanın gününe sahip olanları filtrele
      const weeklyShifts = allShifts.filter((shift) => {
        const shiftDay = new Date(shift.date).getDay();
        return shiftDay === dayOfWeek;
      });

      // Tüm atamaları ve vardiyaları sil
      for (const shift of weeklyShifts) {
        await prisma.shiftAssignment.deleteMany({
          where: { shiftId: shift.id },
        });
        await prisma.shift.delete({
          where: { id: shift.id },
        });
        deletedCount++;
      }
    } else {
      // Sadece bu vardiyayı sil
      await prisma.shiftAssignment.deleteMany({
        where: { shiftId },
      });
      await prisma.shift.delete({
        where: { id: shiftId },
      });
      deletedCount = 1;
    }

    res.json({ 
      message: deleteWeekly 
        ? `Deleted ${deletedCount} weekly shifts successfully` 
        : 'Shift deleted successfully',
      deletedCount 
    });
  } catch (error) {
    console.error('Error deleting shift:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

