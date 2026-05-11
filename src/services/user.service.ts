import { prisma } from '../lib/prisma';

/**
 * Ambil semua user, dengan opsi exclude user tertentu (biasanya diri sendiri)
 */
export const getAllUsers = async (excludeId?: string) => {
  return prisma.user.findMany({
    where: excludeId ? { id: { not: excludeId } } : undefined,
    select: {
      id: true,
      username: true,
      fullName: true,
      role: true,
      regional: { select: { id: true, name: true } },
      ruas:     { select: { id: true, name: true } },
      gerbang:  { select: { id: true, name: true } },
    },
    orderBy: { fullName: 'asc' },
  });
};
