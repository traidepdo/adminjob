import { prisma } from '@/lib/db';

export async function getBlogCategories() {
  return prisma.blogCategory.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getBlogPostsList(options: { search?: string; categoryId?: string; page: number; limit: number }) {
  const { search = '', categoryId = 'ALL', page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;

  const catQuery = categoryId !== 'ALL' ? { categoryId } : {};

  const whereQuery = {
    AND: [
      catQuery,
      search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { excerpt: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
    ],
  };

  const [totalPosts, posts] = await Promise.all([
    prisma.blogPost.count({ where: whereQuery as any }),
    prisma.blogPost.findMany({
      where: whereQuery as any,
      include: {
        category: { select: { name: true } },
        author: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    posts,
    totalPosts,
  };
}
