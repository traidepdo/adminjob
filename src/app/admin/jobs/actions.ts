'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { verifyJWT } from '@/lib/jwt';
import { JobStatus, JobCloseReason } from '@prisma/client';

async function checkAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session')?.value;
  if (!token) throw new Error('Unauthorized');
  const payload = await verifyJWT(token);
  if (!payload || payload.role !== 'ADMIN') throw new Error('Forbidden');
  return payload.userId;
}

export async function approveJob(jobId: string) {
  try {
    const actorId = await checkAdminAuth();

    const updated = await prisma.job.update({
      where: { id: jobId },
      data: {
        status: JobStatus.ACTIVE,
        publishedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'APPROVE_JOB',
        entityType: 'job',
        entityId: jobId,
        actorId,
        newValue: `Approved job position: ${updated.title}`,
      },
    });

    revalidatePath('/admin/jobs');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function closeJob(jobId: string, reason: string) {
  try {
    const actorId = await checkAdminAuth();

    const updated = await prisma.job.update({
      where: { id: jobId },
      data: {
        status: JobStatus.CLOSED,
        closedAt: new Date(),
        closeReason: JobCloseReason.ADMIN_CLOSED,
        archiveReason: reason || 'Closed by administrator',
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'CLOSE_JOB',
        entityType: 'job',
        entityId: jobId,
        actorId,
        newValue: `Closed job position: ${updated.title}. Reason: ${reason}`,
      },
    });

    revalidatePath('/admin/jobs');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateJobBoost(jobId: string, boostLevel: number, featuredDays: number) {
  try {
    const actorId = await checkAdminAuth();

    const featuredUntil = featuredDays > 0 
      ? new Date(Date.now() + featuredDays * 24 * 60 * 60 * 1000) 
      : null;

    const updated = await prisma.job.update({
      where: { id: jobId },
      data: {
        boostLevel,
        featuredUntil,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_JOB_BOOST',
        entityType: 'job',
        entityId: jobId,
        actorId,
        newValue: `Set boost level to ${boostLevel} and featured until ${featuredUntil ? featuredUntil.toLocaleDateString() : 'None'} for job: ${updated.title}`,
      },
    });

    revalidatePath('/admin/jobs');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
