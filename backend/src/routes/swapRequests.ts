import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

const createSwapRequestSchema = z.object({
  targetShiftId: z.string(),
  offeredShiftId: z.string(),
  reason: z.string().optional(),
});

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;

    const where: any = {};
    if (status) where.status = status as string;

    // If not admin/manager, show own requests OR requests where user is the target
    if (!['ADMIN', 'MANAGER'].includes(req.user!.role)) {
      where.OR = [
        { requesterId: req.user!.id },
        { targetUserId: req.user!.id },
      ];
    }

    const requests = await prisma.swapRequest.findMany({
      where,
      include: {
        requester: {
          select: { id: true, name: true, email: true },
        },
        targetUser: {
          select: { id: true, name: true, email: true },
        },
        targetShift: {
          include: { 
            department: true,
            assignments: {
              include: { user: { select: { id: true, name: true } } }
            }
          },
        },
        offeredShift: {
          include: { 
            department: true,
            assignments: {
              include: { user: { select: { id: true, name: true } } }
            }
          },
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
    const data = createSwapRequestSchema.parse(req.body);

    // Check if user owns the offered shift
    const offeredShift = await prisma.shift.findUnique({
      where: { id: data.offeredShiftId },
      include: { assignments: true },
    });

    if (!offeredShift) {
      return res.status(404).json({ error: 'Offered shift not found' });
    }

    const hasAssignment = offeredShift.assignments.some(
      (a) => a.userId === req.user!.id
    );

    if (!hasAssignment) {
      return res.status(403).json({ error: 'You do not own the offered shift' });
    }

    // Check for conflicts
    const targetShift = await prisma.shift.findUnique({
      where: { id: data.targetShiftId },
      include: { assignments: { include: { user: true } } },
    });

    if (!targetShift) {
      return res.status(404).json({ error: 'Target shift not found' });
    }

    // Find target user (the person who owns the target shift)
    const targetAssignment = targetShift.assignments.find((a: any) => a.userId !== req.user!.id);
    if (!targetAssignment) {
      return res.status(400).json({ error: 'Target shift must have an assigned user' });
    }
    const targetUserId = targetAssignment.userId;

    // Check if user already has a shift at that time
    const conflictingShift = await prisma.shiftAssignment.findFirst({
      where: {
        userId: req.user!.id,
        shift: {
          date: targetShift.date,
          OR: [
            {
              AND: [
                { startTime: { lte: targetShift.endTime } },
                { endTime: { gte: targetShift.startTime } },
              ],
            },
          ],
        },
      },
    });

    if (conflictingShift) {
      return res.status(400).json({ error: 'You have a conflicting shift at that time' });
    }

    const request = await prisma.swapRequest.create({
      data: {
        ...data,
        requesterId: req.user!.id,
        targetUserId: targetUserId,
        status: 'PENDING',
      },
      include: {
        requester: {
          select: { id: true, name: true, email: true },
        },
        targetShift: {
          include: { department: true },
        },
        offeredShift: {
          include: { department: true },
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
        title: 'Yeni Vardiya Takası Talebi',
        message: `${req.user!.name} yeni bir vardiya takası talebi oluşturdu.`,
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

router.put('/:id/approve', async (req: AuthRequest, res: Response) => {
  try {
    const request = await prisma.swapRequest.findUnique({
      where: { id: req.params.id },
      include: {
        targetShift: { include: { assignments: true } },
        offeredShift: { include: { assignments: true } },
      },
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ error: 'Request already processed' });
    }

    // Check if user is admin/manager OR is the target user
    const isAuthorized = ['ADMIN', 'MANAGER'].includes(req.user!.role) || 
                        request.targetUserId === req.user!.id;
    
    if (!isAuthorized) {
      return res.status(403).json({ error: 'Not authorized to approve this request' });
    }

    // Find the assignment for offered shift
    const offeredAssignment = request.offeredShift.assignments.find(
      (a) => a.userId === request.requesterId
    );

    if (!offeredAssignment) {
      return res.status(400).json({ error: 'Assignment not found' });
    }

    // Find target shift assignment (if any)
    const targetAssignment = request.targetShift.assignments[0];

    // Update swap request
    await prisma.swapRequest.update({
      where: { id: req.params.id },
      data: {
        status: 'APPROVED',
        approvedBy: req.user!.id,
        approvedAt: new Date(),
      },
    });

    // Swap assignments
    await prisma.shiftAssignment.update({
      where: { id: offeredAssignment.id },
      data: { shiftId: request.targetShiftId },
    });

    if (targetAssignment) {
      await prisma.shiftAssignment.update({
        where: { id: targetAssignment.id },
        data: { shiftId: request.offeredShiftId },
      });
    } else {
      // Create new assignment for target shift
      await prisma.shiftAssignment.create({
        data: {
          shiftId: request.targetShiftId,
          userId: request.requesterId,
          status: 'ASSIGNED',
        },
      });
    }

    // Notify requester
    await prisma.notification.create({
      data: {
        userId: request.requesterId,
        type: 'SWAP_APPROVED',
        title: 'Vardiya Takası Onaylandı',
        message: 'Vardiya takas talebiniz onaylandı.',
      },
    });

    res.json({ message: 'Swap approved and assignments updated' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id/reject', async (req: AuthRequest, res: Response) => {
  try {
    const request = await prisma.swapRequest.findUnique({
      where: { id: req.params.id },
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Check if user is admin/manager OR is the target user
    const isAuthorized = ['ADMIN', 'MANAGER'].includes(req.user!.role) || 
                        request.targetUserId === req.user!.id;
    
    if (!isAuthorized) {
      return res.status(403).json({ error: 'Not authorized to reject this request' });
    }

    const updated = await prisma.swapRequest.update({
      where: { id: req.params.id },
      data: {
        status: 'REJECTED',
        approvedBy: req.user!.id,
        approvedAt: new Date(),
      },
    });

    // Notify requester
    await prisma.notification.create({
      data: {
        userId: request.requesterId,
        type: 'SWAP_REJECTED',
        title: 'Vardiya Takası Reddedildi',
        message: 'Vardiya takas talebiniz reddedildi.',
      },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

