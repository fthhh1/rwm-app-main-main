import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const settings = await prisma.settings.findMany({
      where: {
        OR: [{ userId: null }, { userId: req.user!.id }],
      },
    });

    const settingsMap = settings.reduce((acc: any, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});

    res.json(settingsMap);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/', async (req: AuthRequest, res: Response) => {
  try {
    const updates = req.body;

    for (const [key, value] of Object.entries(updates)) {
      await prisma.settings.upsert({
        where: {
          key_userId: {
            key,
            userId: req.user!.id || null,
          },
        },
        update: { value: String(value) },
        create: {
          key,
          value: String(value),
          userId: req.user!.id || null,
        },
      });
    }

    res.json({ message: 'Settings updated' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

