import { prisma } from '@/lib/db';

export async function getUsersList(options: { search?: string; role?: string; page: number; limit: number }) {
  const { search = '', role = 'ALL', page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;

  // Build filter query
  const whereQuery = {
    AND: [
      role !== 'ALL' ? { role: role as any } : {},
      search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
    ],
  };

  const [totalUsers, users] = await Promise.all([
    prisma.user.count({ where: whereQuery as any }),
    prisma.user.findMany({
      where: whereQuery as any,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    users,
    totalUsers,
  };
}
