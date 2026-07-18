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

export async function toggleUserActive(userId: string, currentStatus: boolean) {
  try {
    const actorId = await checkAdminAuth();
    
    // Prevent locking/deactivating yourself
    if (userId === actorId) {
      throw new Error('You cannot deactivate your own account.');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !currentStatus },
    });

    await prisma.auditLog.create({
      data: {
        action: 'TOGGLE_USER_ACTIVE',
        entityType: 'user',
        entityId: userId,
        actorId,
        newValue: `Set isActive to ${!currentStatus} for user: ${updated.email}`,
      },
    });

    revalidatePath('/admin/users');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleUserLock(userId: string, currentStatus: boolean) {
  try {
    const actorId = await checkAdminAuth();

    // Prevent locking/deactivating yourself
    if (userId === actorId) {
      throw new Error('You cannot lock your own account.');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isLocked: !currentStatus },
    });

    await prisma.auditLog.create({
      data: {
        action: 'TOGGLE_USER_LOCK',
        entityType: 'user',
        entityId: userId,
        actorId,
        newValue: `Set isLocked to ${!currentStatus} for user: ${updated.email}`,
      },
    });

    revalidatePath('/admin/users');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
