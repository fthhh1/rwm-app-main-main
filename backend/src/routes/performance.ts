import { Router, Response } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { userId, startDate, endDate, departmentId } = req.query;

    const where: any = {};
    if (userId) where.userId = userId as string;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }

    // If staff, only show own performance
    if (req.user!.role === 'STAFF') {
      where.userId = req.user!.id;
    } else if (departmentId) {
      // Filter by department
      const users = await prisma.user.findMany({
        where: { departmentId: departmentId as string },
        select: { id: true },
      });
      where.userId = { in: users.map((u) => u.id) };
    }

    const snapshots = await prisma.performanceSnapshot.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, department: true },
        },
      },
      orderBy: { date: 'desc' },
    });

    // Aggregate if needed
    if (userId && !startDate) {
      const latest = snapshots[0];
      if (latest) {
        return res.json({
          user: latest.user,
          latest: latest,
          history: snapshots,
        });
      }
    }

    res.json(snapshots);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:userId', async (req: AuthRequest, res: Response) => {
  try {
    // Check permission
    if (req.user!.role === 'STAFF' && req.params.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const snapshots = await prisma.performanceSnapshot.findMany({
      where: { userId: req.params.userId },
      orderBy: { date: 'desc' },
      take: 12,
    });

    const user = await prisma.user.findUnique({
      where: { id: req.params.userId },
      select: { id: true, name: true, email: true, department: true },
    });

    res.json({
      user,
      snapshots,
      latest: snapshots[0],
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

