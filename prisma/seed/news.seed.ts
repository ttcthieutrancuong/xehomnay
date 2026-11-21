import { newsArticles } from "../../src/features/news/data/articles";
import type { Prisma, PrismaClient } from "../../src/generated/prisma/client";

function toEditorDocument(
  article: (typeof newsArticles)[number],
): Prisma.InputJsonValue {
  const content: Prisma.InputJsonArray = [
    {
      type: "paragraph",
      content: [{ type: "text", text: article.introduction }],
    },
    ...article.sections.flatMap((section) => [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: section.heading }],
      },
      ...section.paragraphs.map((paragraph) => ({
        type: "paragraph",
        content: [{ type: "text", text: paragraph }],
      })),
      ...(section.points?.length
        ? [
            {
              type: "bulletList",
              content: section.points.map((point) => ({
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: point }],
                  },
                ],
              })),
            },
          ]
        : []),
    ]),
  ];
  return { type: "doc", content };
}

export async function seedNewsArticles(prisma: PrismaClient) {
  let createdCount = 0;
  for (const article of newsArticles) {
    const existing = await prisma.newsArticle.findUnique({
      where: { slug: article.slug },
      select: { id: true },
    });
    if (existing) continue;
    await prisma.newsArticle.create({
      data: {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        category: article.category,
        content: toEditorDocument(article),
        coverImageUrl: article.image,
        coverImageAlt: article.imageAlt,
        status: "PUBLISHED",
        isFeatured: Boolean(article.featured),
        publishedAt: new Date(),
      },
    });
    createdCount += 1;
  }
  console.info(`Đã thêm ${createdCount} bài viết tin tức.`);
}
