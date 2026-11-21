import { SITE_URL } from "@/lib/constants";
import { prisma } from "@/server/prisma";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ["", "/gioi-thieu", "/tin-tuc", "/lien-he"];
  const [categories, cars, articles] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      select: { id: true, updatedAt: true },
    }),
    prisma.car.findMany({
      where: { isActive: true, deletedAt: null },
      select: { id: true, updatedAt: true },
    }),
    prisma.newsArticle.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...staticPages.map((pathname) => ({
      url: new URL(pathname, SITE_URL).toString(),
      changeFrequency: "monthly" as const,
      priority: pathname === "" ? 1 : 0.7,
    })),
    ...categories.map((category) => ({
      url: new URL(`/dich-vu/${category.id}`, SITE_URL).toString(),
      lastModified: category.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...cars.map((car) => ({
      url: new URL(`/xe/${car.id}`, SITE_URL).toString(),
      lastModified: car.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...articles.map((article) => ({
      url: new URL(`/tin-tuc/${article.slug}`, SITE_URL).toString(),
      lastModified: article.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
