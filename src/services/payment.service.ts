import { prisma } from '@/lib/db';
import { PaymentStatus } from '@prisma/client';

export async function getRevenueStats() {
  const [completedBoostPayments, completedQuotaPurchases] = await Promise.all([
    prisma.payment.findMany({
      where: { status: 'COMPLETED' },
      select: { amount: true }
    }),
    prisma.quotaPurchase.findMany({
      where: { status: 'COMPLETED' },
      select: { amount: true }
    }),
  ]);

  const totalBoostRevenue = completedBoostPayments.reduce((acc, curr) => acc + curr.amount, 0);
  const totalQuotaRevenue = completedQuotaPurchases.reduce((acc, curr) => acc + curr.amount, 0);
  const grandTotalRevenue = totalBoostRevenue + totalQuotaRevenue;

  return {
    totalBoostRevenue,
    totalQuotaRevenue,
    grandTotalRevenue,
  };
}

export async function getBoostPaymentsList(options: { status?: string; page: number; limit: number }) {
  const { status = 'ALL', page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;

  const statusQuery = status !== 'ALL' ? { status: status as PaymentStatus } : {};

  const [totalPayments, payments] = await Promise.all([
    prisma.payment.count({ where: statusQuery }),
    prisma.payment.findMany({
      where: statusQuery,
      include: {
        user: { select: { name: true, email: true } },
        job: { select: { title: true } },
        package: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
  ]);

  return {
    payments,
    totalPayments,
  };
}

export async function getQuotaPurchasesList(options: { status?: string; page: number; limit: number }) {
  const { status = 'ALL', page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;

  const statusQuery = status !== 'ALL' ? { status: status as PaymentStatus } : {};

  const [totalQuotaPurchases, purchases] = await Promise.all([
    prisma.quotaPurchase.count({ where: statusQuery }),
    prisma.quotaPurchase.findMany({
      where: statusQuery,
      include: {
        user: { select: { name: true, email: true } },
        package: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
  ]);

  return {
    purchases,
    totalQuotaPurchases,
  };
}
