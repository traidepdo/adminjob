import { prisma } from '@/lib/db';
import { JobStatus } from '@prisma/client';

export async function getJobsList(options: { search?: string; status?: string; page: number; limit: number }) {
  const { search = '', status = 'ALL', page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;

  // Build filter query
  const statusFilter = 
    status !== 'ALL' 
      ? { status: status as JobStatus } 
      : {};

  const whereQuery = {
    AND: [
      statusFilter,
      search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { company: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {},
    ],
  };

  const [totalJobs, jobs] = await Promise.all([
    prisma.job.count({ where: whereQuery as any }),
    prisma.job.findMany({
      where: whereQuery as any,
      include: {
        company: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    jobs,
    totalJobs,
  };
}
