'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { verifyJWT } from '@/lib/jwt';

async function checkAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session')?.value;
  if (!token) throw new Error('Unauthorized');
  const payload = await verifyJWT(token);
  if (!payload || payload.role !== 'ADMIN') throw new Error('Forbidden');
  return payload.userId;
}

export async function toggleCompanyApproval(companyId: string, currentStatus: boolean) {
  try {
    const actorId = await checkAdminAuth();

    const updated = await prisma.company.update({
      where: { id: companyId },
      data: { isApproved: !currentStatus },
    });

    await prisma.auditLog.create({
      data: {
        action: 'TOGGLE_COMPANY_APPROVAL',
        entityType: 'company',
        entityId: companyId,
        actorId,
        newValue: `Set isApproved to ${!currentStatus} for company: ${updated.name}`,
      },
    });

    // If company is approved, notify owner or activate their pending items (optional)
    revalidatePath('/admin/companies');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleCompanyActive(companyId: string, currentStatus: boolean) {
  try {
    const actorId = await checkAdminAuth();

    const updated = await prisma.company.update({
      where: { id: companyId },
      data: { isActive: !currentStatus },
    });

    await prisma.auditLog.create({
      data: {
        action: 'TOGGLE_COMPANY_ACTIVE',
        entityType: 'company',
        entityId: companyId,
        actorId,
        newValue: `Set isActive to ${!currentStatus} for company: ${updated.name}`,
      },
    });

    revalidatePath('/admin/companies');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
