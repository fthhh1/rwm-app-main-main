import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { generateToken } from '../utils/jwt';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  expectedRole: z.enum(['STAFF', 'ADMIN', 'MANAGER', 'SUPERVISOR', 'MUHASEBE']).optional(),
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password, expectedRole } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email },
      include: { department: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Role kontrolü - eğer expectedRole belirtilmişse kontrol et
    if (expectedRole) {
      if (expectedRole === 'STAFF' && user.role !== 'STAFF') {
        return res.status(403).json({ error: 'Bu giriş yalnızca personel için geçerlidir' });
      }
      if (expectedRole === 'ADMIN') {
        // Admin sekmesi: ADMIN, MANAGER, SUPERVISOR kabul edilir
        if (!['ADMIN', 'MANAGER', 'SUPERVISOR'].includes(user.role)) {
          return res.status(403).json({ error: 'Bu giriş yalnızca yöneticiler için geçerlidir' });
        }
      }
      if (expectedRole === 'MUHASEBE' && user.role !== 'MUHASEBE') {
        return res.status(403).json({ error: 'Bu giriş yalnızca muhasebe için geçerlidir' });
      }
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('[LOGIN ERROR]', error);
    console.error('[LOGIN ERROR] Stack:', error instanceof Error ? error.stack : 'No stack trace');
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error('[LOGIN ERROR] Full details:', { message: errorMessage, stack: errorStack });
    res.status(500).json({ error: 'Internal server error', details: errorMessage });
  }
});

router.get('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.substring(7);
    const { verifyToken } = await import('../utils/jwt');
    const payload = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { department: true },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;

