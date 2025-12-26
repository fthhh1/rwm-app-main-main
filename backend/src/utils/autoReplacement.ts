import prisma from './prisma';

interface ReplacementResult {
  success: boolean;
  assignedUsers: Array<{ userId: string; userName: string; shiftId: string }>;
  message: string;
}

/**
 * İzin onaylandığında otomatik yerine adam atama
 */
export async function autoAssignReplacement(
  leaveRequestId: string,
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<ReplacementResult> {
  try {
    // İzin kullanan personelin bilgilerini al
    const leaveUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        department: true,
        skills: {
          include: {
            skill: true,
          },
        },
        shiftAssignments: {
          where: {
            shift: {
              date: {
                gte: startDate,
                lte: endDate,
              },
            },
          },
          include: {
            shift: {
              include: {
                department: true,
              },
            },
          },
        },
      },
    });

    if (!leaveUser || !leaveUser.department) {
      return {
        success: false,
        assignedUsers: [],
        message: 'İzin kullanan personel bulunamadı veya departmanı yok',
      };
    }

    const assignedUsers: Array<{ userId: string; userName: string; shiftId: string }> = [];
    const messages: string[] = [];

    // İzin tarihleri arasındaki vardiyaları bul
    const affectedShifts = leaveUser.shiftAssignments.map((sa) => sa.shift);

    for (const shiftData of affectedShifts) {
      // Vardiyanın güncel bilgilerini al (atamalar dahil)
      const shift = await prisma.shift.findUnique({
        where: { id: shiftData.id },
        include: {
          department: true,
          assignments: true,
        },
      });

      if (!shift || !shift.department) continue;

      // Bu vardiyada zaten yeterli personel varsa atlama
      if (shift.assignments.length >= shift.maxStaff) {
        continue;
      }

      // Uygun yedek personel bul
      const replacement = await findReplacement(
        {
          id: shift.id,
          date: shift.date,
          startTime: shift.startTime,
          endTime: shift.endTime,
          department: {
            id: shift.department.id,
            name: shift.department.name,
          },
        },
        leaveUser.departmentId!,
        leaveUser.skills.map((us) => us.skillId),
        startDate,
        endDate,
        userId
      );

      if (replacement) {
        // Personeli vardiyaya ata
        const assignment = await prisma.shiftAssignment.create({
          data: {
            shiftId: shift.id,
            userId: replacement.id,
            status: 'ASSIGNED',
          },
        });

        assignedUsers.push({
          userId: replacement.id,
          userName: replacement.name,
          shiftId: shift.id,
        });

        // Bildirim gönder
        await prisma.notification.create({
          data: {
            userId: replacement.id,
            type: 'SHIFT_ASSIGNED',
            title: 'Yerine Adam Ataması',
            message: `${leaveUser.name} izin kullandığı için ${shift.department.name} departmanında ${shift.date.toLocaleDateString('tr-TR')} tarihinde ${shift.startTime}-${shift.endTime} saatleri arasında vardiyaya atandınız.`,
          },
        });

        messages.push(
          `${replacement.name} ${shift.department.name} departmanına atandı (${shift.date.toLocaleDateString('tr-TR')})`
        );
      } else {
        messages.push(
          `${shift.department.name} departmanı için uygun yedek personel bulunamadı (${shift.date.toLocaleDateString('tr-TR')})`
        );
      }
    }

    return {
      success: assignedUsers.length > 0,
      assignedUsers,
      message: messages.join('; '),
    };
  } catch (error) {
    console.error('Auto replacement error:', error);
    return {
      success: false,
      assignedUsers: [],
      message: 'Otomatik yerine adam atama sırasında hata oluştu',
    };
  }
}

/**
 * Uygun yedek personel bulma algoritması
 */
async function findReplacement(
  shift: { id: string; date: Date; startTime: string; endTime: string; department: { id: string; name: string } },
  requiredDepartmentId: string,
  requiredSkillIds: string[],
  leaveStartDate: Date,
  leaveEndDate: Date,
  excludeUserId: string
) {
  // Shift tarihini Date objesine çevir
  const shiftDate = shift.date instanceof Date ? shift.date : new Date(shift.date);
  shiftDate.setHours(0, 0, 0, 0);

  // 1. Öncelik: Aynı departmanda, o saatte boş olan personel
  const sameDeptCandidates = await prisma.user.findMany({
    where: {
      role: 'STAFF',
      departmentId: requiredDepartmentId,
      id: { not: excludeUserId },
      shiftAssignments: {
        none: {
          shift: {
            date: shiftDate,
            OR: [
              {
                AND: [
                  { startTime: { lte: shift.startTime } },
                  { endTime: { gt: shift.startTime } },
                ],
              },
              {
                AND: [
                  { startTime: { lt: shift.endTime } },
                  { endTime: { gte: shift.endTime } },
                ],
              },
              {
                AND: [
                  { startTime: { gte: shift.startTime } },
                  { endTime: { lte: shift.endTime } },
                ],
              },
            ],
          },
        },
      },
      leaveRequests: {
        none: {
          status: 'APPROVED',
          OR: [
            {
              AND: [
                { startDate: { lte: shiftDate } },
                { endDate: { gte: shiftDate } },
              ],
            },
          ],
        },
      },
    },
    include: {
      skills: {
        include: {
          skill: true,
        },
      },
    },
  });

  // Aynı departmandan uygun personel varsa döndür
  if (sameDeptCandidates.length > 0) {
    // Yetkinlik puanına göre sırala
    const scored = sameDeptCandidates.map((user) => ({
      user,
      score: calculateSkillScore(user.skills, requiredSkillIds),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].user;
  }

  // 2. Alternatif: Başka departmanda ama aynı yetkinliklere sahip personel
  const otherDeptCandidates = await prisma.user.findMany({
    where: {
      role: 'STAFF',
      departmentId: { not: requiredDepartmentId },
      id: { not: excludeUserId },
      ...(requiredSkillIds.length > 0 && {
        skills: {
          some: {
            skillId: { in: requiredSkillIds },
          },
        },
      }),
      shiftAssignments: {
        none: {
          shift: {
            date: shiftDate,
            OR: [
              {
                AND: [
                  { startTime: { lte: shift.startTime } },
                  { endTime: { gt: shift.startTime } },
                ],
              },
              {
                AND: [
                  { startTime: { lt: shift.endTime } },
                  { endTime: { gte: shift.endTime } },
                ],
              },
              {
                AND: [
                  { startTime: { gte: shift.startTime } },
                  { endTime: { lte: shift.endTime } },
                ],
              },
            ],
          },
        },
      },
      leaveRequests: {
        none: {
          status: 'APPROVED',
          OR: [
            {
              AND: [
                { startDate: { lte: shiftDate } },
                { endDate: { gte: shiftDate } },
              ],
            },
          ],
        },
      },
    },
    include: {
      skills: {
        include: {
          skill: true,
        },
      },
    },
  });

  if (otherDeptCandidates.length > 0) {
    // Yetkinlik puanına göre sırala
    const scored = otherDeptCandidates.map((user) => ({
      user,
      score: calculateSkillScore(user.skills, requiredSkillIds),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].user;
  }

  // 3. Son çare: Ekstracı personel (fazla mesai yapabilir)
  const extraStaff = await prisma.user.findMany({
    where: {
      role: 'STAFF',
      isExtra: true,
      id: { not: excludeUserId },
      shiftAssignments: {
        none: {
          shift: {
            date: shiftDate,
            OR: [
              {
                AND: [
                  { startTime: { lte: shift.startTime } },
                  { endTime: { gt: shift.startTime } },
                ],
              },
              {
                AND: [
                  { startTime: { lt: shift.endTime } },
                  { endTime: { gte: shift.endTime } },
                ],
              },
            ],
          },
        },
      },
      leaveRequests: {
        none: {
          status: 'APPROVED',
          OR: [
            {
              AND: [
                { startDate: { lte: shiftDate } },
                { endDate: { gte: shiftDate } },
              ],
            },
          ],
        },
      },
    },
    take: 1,
  });

  if (extraStaff.length > 0) {
    return extraStaff[0];
  }

  return null;
}

/**
 * Yetkinlik puanı hesaplama
 */
function calculateSkillScore(userSkills: any[], requiredSkillIds: string[]): number {
  let score = 0;
  for (const userSkill of userSkills) {
    if (requiredSkillIds.includes(userSkill.skillId)) {
      score += userSkill.level; // 1-5 arası puan
    }
  }
  return score;
}

