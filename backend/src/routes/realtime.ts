import { Router, Response } from 'express';
import prisma from '../utils/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(requireRole('ADMIN', 'MANAGER'));

router.get('/summary', async (req: AuthRequest, res: Response) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      totalEmployees,
      activeShifts,
      pendingLeaves,
      pendingSwaps,
      todayShifts,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STAFF' } }),
      prisma.shift.count({
        where: {
          date: { gte: today },
          assignments: { some: {} },
        },
      }),
      prisma.leaveRequest.count({ where: { status: 'PENDING' } }),
      prisma.swapRequest.count({ where: { status: 'PENDING' } }),
      prisma.shift.findMany({
        where: { date: today },
        include: {
          department: true,
          assignments: {
            include: {
              user: {
                select: { id: true, name: true },
              },
            },
          },
        },
      }),
    ]);

    res.json({
      totalEmployees,
      activeShifts,
      pendingLeaves,
      pendingSwaps,
      todayShifts,
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/chart', async (req: AuthRequest, res: Response) => {
  try {
    const { days = 7 } = req.query;
    const daysNum = parseInt(days as string);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    const shifts = await prisma.shift.findMany({
      where: {
        date: { gte: startDate },
      },
      include: {
        assignments: true,
        department: true,
      },
    });

    // Group by date
    const chartData = shifts.reduce((acc: any, shift) => {
      const dateKey = shift.date.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = { date: dateKey, count: 0, departments: {} };
      }
      acc[dateKey].count += shift.assignments.length;
      acc[dateKey].departments[shift.department.name] =
        (acc[dateKey].departments[shift.department.name] || 0) + shift.assignments.length;
      return acc;
    }, {});

    res.json(Object.values(chartData));
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/department-status', async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const departments = await prisma.department.findMany({
      include: {
        shifts: {
          where: { date: today },
          include: {
            assignments: true,
          },
        },
        _count: {
          select: { users: true },
        },
      },
    });

    const status = departments.map((dept) => {
      const totalShifts = dept.shifts.length;
      const totalAssignments = dept.shifts.reduce(
        (sum, shift) => sum + shift.assignments.length,
        0
      );
      const totalCapacity = dept.shifts.reduce(
        (sum, shift) => sum + shift.maxStaff,
        0
      );

      return {
        id: dept.id,
        name: dept.name,
        color: dept.color,
        totalEmployees: dept._count.users,
        currentShifts: totalShifts,
        currentStaff: totalAssignments,
        capacity: totalCapacity,
        occupancy: totalCapacity > 0 ? (totalAssignments / totalCapacity) * 100 : 0,
      };
    });

    res.json(status);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/transfer-suggestions', async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const departments = await prisma.department.findMany({
      include: {
        shifts: {
          where: { date: today },
          include: {
            assignments: true,
          },
        },
      },
    });

    const suggestions = [];

    for (const dept of departments) {
      for (const shift of dept.shifts) {
        const current = shift.assignments.length;
        const needed = shift.maxStaff - current;

        if (needed > 0) {
          // Find departments with excess staff
          for (const otherDept of departments) {
            if (otherDept.id === dept.id) continue;

            for (const otherShift of otherDept.shifts) {
              const excess = otherShift.assignments.length - otherShift.maxStaff;
              if (excess > 0) {
                suggestions.push({
                  fromDepartment: otherDept.name,
                  fromShift: `${otherShift.startTime}-${otherShift.endTime}`,
                  toDepartment: dept.name,
                  toShift: `${shift.startTime}-${shift.endTime}`,
                  suggestedTransfers: Math.min(needed, excess),
                });
              }
            }
          }
        }
      }
    }

    res.json(suggestions.slice(0, 10)); // Limit to 10 suggestions
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

