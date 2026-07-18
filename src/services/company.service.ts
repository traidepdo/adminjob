import { prisma } from '@/lib/db';

export async function getCompaniesList(options: { search?: string; approved?: string; page: number; limit: number }) {
  const { search = '', approved = 'ALL', page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;

  // Build filter query
  const approvalFilter = 
    approved === 'APPROVED' 
      ? { isApproved: true } 
      : approved === 'PENDING' 
        ? { isApproved: false } 
        : {};

  const whereQuery = {
    AND: [
      approvalFilter,
      search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { owner: { name: { contains: search, mode: 'insensitive' } } },
              { owner: { email: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {},
    ],
  };

  const [totalCompanies, companies] = await Promise.all([
    prisma.company.count({ where: whereQuery as any }),
    prisma.company.findMany({
      where: whereQuery as any,
      include: {
        owner: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    companies,
    totalCompanies,
  };
}
