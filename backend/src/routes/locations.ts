import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Tüm bölgelerdeki çalışan sayılarını getir
router.get('/counts', requireRole('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req: AuthRequest, res: Response) => {
  try {
    const locations = [
      'DEPO', 'ÇAMAŞIRHANE', 'MUHASEBE', 'KASAPHANE', 'BARDAKHANE', 
      'BULAŞIKHANE', 'MUTFAK', 'VALE', 'GÜVENLİK', 'KAPALI SALON', 
      'BAHÇE', 'KÖŞK', 'GAVRİLLİ 1', 'GAVRİLLİ 2'
    ];

    const counts: Record<string, number> = {};
    
    for (const location of locations) {
      const count = await prisma.user.count({
        where: {
          location: location,
          role: 'STAFF'
        }
      });
      counts[location] = count;
    }

    res.json(counts);
  } catch (error) {
    console.error('Error fetching location counts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Belirli bir bölgedeki çalışanları getir
router.get('/:location/employees', requireRole('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req: AuthRequest, res: Response) => {
  try {
    const { location } = req.params;

    const employees = await prisma.user.findMany({
      where: {
        location: location,
        role: 'STAFF'
      },
      include: {
        department: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    const employeesWithoutPassword = employees.map(({ password, ...user }) => user);
    res.json(employeesWithoutPassword);
  } catch (error) {
    console.error('Error fetching location employees:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Çalışanı bölgeye ata
router.post('/:location/assign', requireRole('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req: AuthRequest, res: Response) => {
  try {
    const { location } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { location: location },
      include: { department: true }
    });

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Error assigning user to location:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Çalışanı bölgeden kaldır
router.delete('/:location/remove/:userId', requireRole('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req: AuthRequest, res: Response) => {
  try {
    const { location, userId } = req.params;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { location: null },
      include: { department: true }
    });

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Error removing user from location:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Tüm çalışanları getir (bölge ataması için)
router.get('/employees/all', requireRole('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req: AuthRequest, res: Response) => {
  try {
    const employees = await prisma.user.findMany({
      where: {
        role: 'STAFF'
      },
      include: {
        department: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    const employeesWithoutPassword = employees.map(({ password, ...user }) => user);
    res.json(employeesWithoutPassword);
  } catch (error) {
    console.error('Error fetching all employees:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

