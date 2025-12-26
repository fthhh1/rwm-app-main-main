import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import prisma from '../utils/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);
// MUHASEBE rolü de users endpoint'ine erişebilmeli (sadece okuma için)
router.use((req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role === 'MUHASEBE' && req.method === 'GET') {
    // MUHASEBE rolü sadece GET isteklerine izin verilir
    return next();
  }
  // Diğer roller için normal kontrol
  return requireRole('ADMIN', 'MANAGER')(req, res, next);
});

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(['ADMIN', 'MANAGER', 'SUPERVISOR', 'STAFF', 'MUHASEBE']),
  departmentId: z.string().optional(),
  isExtra: z.boolean().optional(),
});

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { departmentId, role, search } = req.query;

    const where: any = {};
    if (departmentId) where.departmentId = departmentId as string;
    if (role) where.role = role as string;
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        department: true,
        skills: {
          include: { skill: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const usersWithoutPassword = users.map(({ password, ...user }) => user);

    res.json(usersWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const data = createUserSchema.parse(req.body);
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role,
        departmentId: data.departmentId || undefined,
        avatarUrl: req.body.avatarUrl || undefined,
        isExtra: data.isExtra || false,
      },
      include: { department: true },
    });

    const { password, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        department: true,
        skills: { include: { skill: true } },
        performanceSnapshots: {
          orderBy: { date: 'desc' },
          take: 12,
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const updateData: any = {};
    if (req.body.name) updateData.name = req.body.name;
    if (req.body.role) updateData.role = req.body.role;
    if (req.body.departmentId !== undefined) updateData.departmentId = req.body.departmentId;
    if (req.body.avatarUrl !== undefined) updateData.avatarUrl = req.body.avatarUrl;
    
    // isExtra boolean kontrolü - hem true hem false değerlerini kabul et
    if (req.body.isExtra !== undefined && req.body.isExtra !== null) {
      updateData.isExtra = Boolean(req.body.isExtra);
      console.log('isExtra update - Request body:', req.body.isExtra, 'Type:', typeof req.body.isExtra);
      console.log('isExtra update - Converted to boolean:', updateData.isExtra);
    } else {
      // Eğer isExtra gönderilmediyse, mevcut değeri koru
      const currentUser = await prisma.user.findUnique({ where: { id: req.params.id } });
      if (currentUser) {
        updateData.isExtra = currentUser.isExtra;
        console.log('isExtra not provided, keeping current value:', currentUser.isExtra);
      }
    }
    
    if (req.body.password) {
      updateData.password = await bcrypt.hash(req.body.password, 10);
    }

    console.log('Update data:', updateData);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: updateData,
      include: { department: true },
    });

    console.log('Updated user:', { id: user.id, name: user.name, isExtra: user.isExtra, isExtraType: typeof user.isExtra });
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    await prisma.user.delete({
      where: { id: req.params.id },
    });
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

