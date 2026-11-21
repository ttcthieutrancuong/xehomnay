import "server-only";

import { prisma } from "@/server/prisma";
import { cache } from "react";

export const getPublicNewsArticles = cache(async (take?: number) => {
  return prisma.newsArticle.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { id: "desc" }],
    ...(take ? { take } : {}),
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      seoTitle: true,
      seoDescription: true,
      category: true,
      coverImageUrl: true,
      coverImageAlt: true,
      status: true,
      isFeatured: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      author: { select: { name: true, email: true } },
    },
  });
});

export const getPublicNewsArticle = cache(async (slug: string) => {
  return prisma.newsArticle.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      seoTitle: true,
      seoDescription: true,
      category: true,
      content: true,
      coverImageUrl: true,
      coverImageAlt: true,
      status: true,
      isFeatured: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      author: { select: { name: true, email: true } },
    },
  });
});
