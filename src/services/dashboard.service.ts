import { prisma } from '@/lib/db';

export async function getDashboardStats() {
  const [
    totalUsers,
    totalCompanies,
    activeJobs,
    pendingJobs,
    pendingCompanies,
    candidateCount,
    employerCount,
    adminCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.company.count(),
    prisma.job.count({ where: { status: 'ACTIVE' } }),
    prisma.job.count({ where: { status: 'PENDING' } }),
    prisma.company.count({ where: { isApproved: false } }),
    prisma.user.count({ where: { role: 'CANDIDATE' } }),
    prisma.user.count({ where: { role: 'EMPLOYER' } }),
    prisma.user.count({ where: { role: 'ADMIN' } }),
  ]);

  const [paymentSum, purchaseSum] = await Promise.all([
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: 'COMPLETED' },
    }),
    prisma.quotaPurchase.aggregate({
      _sum: { amount: true },
      where: { status: 'COMPLETED' },
    }),
  ]);

  const totalRevenue = (paymentSum._sum.amount || 0) + (purchaseSum._sum.amount || 0);

  return {
    totalUsers,
    totalCompanies,
    activeJobs,
    pendingJobs,
    pendingCompanies,
    candidateCount,
    employerCount,
    adminCount,
    totalRevenue,
  };
}

export async function getRecentJobs(limit: number = 5) {
  return prisma.job.findMany({
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: {
      company: { select: { name: true } },
      category: { select: { name: true } },
    },
  });
}

export async function getRecentAuditLogs() {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
  });
}
