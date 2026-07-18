'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { verifyJWT } from '@/lib/jwt';
import { BlogType } from '@prisma/client';

async function checkAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session')?.value;
  if (!token) throw new Error('Unauthorized');
  const payload = await verifyJWT(token);
  if (!payload || payload.role !== 'ADMIN') throw new Error('Forbidden');
  return payload.userId;
}

export async function createBlogCategory(name: string) {
  try {
    const actorId = await checkAdminAuth();
    if (!name.trim()) throw new Error('Category name cannot be empty');

    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const category = await prisma.blogCategory.create({
      data: { name, slug },
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_BLOG_CATEGORY',
        entityType: 'blog_category',
        entityId: category.id,
        actorId,
        newValue: `Created blog category: ${name}`,
      },
    });

    revalidatePath('/admin/blogs');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleBlogPublish(postId: string, currentStatus: boolean) {
  try {
    const actorId = await checkAdminAuth();

    const updated = await prisma.blogPost.update({
      where: { id: postId },
      data: { isPublished: !currentStatus },
    });

    await prisma.auditLog.create({
      data: {
        action: 'TOGGLE_BLOG_PUBLISH',
        entityType: 'blog_post',
        entityId: postId,
        actorId,
        newValue: `Set isPublished to ${!currentStatus} for post: ${updated.title}`,
      },
    });

    revalidatePath('/admin/blogs');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createBlogPost(formData: {
  title: string;
  excerpt: string;
  content: string;
  categoryId: string;
  thumbnail?: string;
}) {
  try {
    const actorId = await checkAdminAuth();
    const { title, excerpt, content, categoryId, thumbnail } = formData;

    if (!title.trim()) throw new Error('Title is required');

    const slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Math.floor(Math.random() * 100000);

    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        excerpt,
        content: JSON.stringify({ body: content }),
        thumbnail: thumbnail || null,
        categoryId: categoryId || null,
        authorId: actorId,
        type: BlogType.NORMAL,
        isPublished: false,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE_BLOG_POST',
        entityType: 'blog_post',
        entityId: post.id,
        actorId,
        newValue: `Created new blog post: ${title}`,
      },
    });

    revalidatePath('/admin/blogs');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteBlogPost(postId: string) {
  try {
    const actorId = await checkAdminAuth();

    const deleted = await prisma.blogPost.delete({
      where: { id: postId },
    });

    await prisma.auditLog.create({
      data: {
        action: 'DELETE_BLOG_POST',
        entityType: 'blog_post',
        entityId: postId,
        actorId,
        newValue: `Deleted blog post: ${deleted.title}`,
      },
    });

    revalidatePath('/admin/blogs');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
