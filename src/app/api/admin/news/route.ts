import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import { newsArticleSchema } from "@/features/news/schemas/news-article.schema";
import { NewsArticleStatus, Prisma } from "@/generated/prisma/client";
import { authOptions } from "@/lib/auth";
import { isValidManagedImageAsset } from "@/server/cloudinary";
import { prisma } from "@/server/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(120).default(""),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  sort: z
    .enum(["title", "createdAt", "updatedAt", "publishedAt", "status"])
    .default("createdAt"),
  direction: z.enum(["asc", "desc"]).default("desc"),
});

export async function GET(request: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const parsed = querySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Bộ lọc bài viết không hợp lệ." },
      { status: 400 },
    );
  }

  const { page, pageSize, search, status, sort, direction } = parsed.data;
  const where: Prisma.NewsArticleWhereInput = {
    deletedAt: null,
    ...(status ? { status: status as NewsArticleStatus } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { excerpt: { contains: search, mode: "insensitive" } },
            { category: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [rows, rowCount] = await Promise.all([
    prisma.newsArticle.findMany({
      where,
      orderBy: [{ [sort]: direction }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        seoTitle: true,
        seoDescription: true,
        category: true,
        status: true,
        isFeatured: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.newsArticle.count({ where }),
  ]);

  return NextResponse.json({ rows, rowCount });
}

export async function POST(request: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const parsed = newsArticleSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        message:
          parsed.error.issues[0]?.message ?? "Thông tin bài viết không hợp lệ.",
      },
      { status: 400 },
    );
  }

  if (
    !isValidManagedImageAsset(
      "news",
      parsed.data.coverImageUrl,
      parsed.data.coverImagePublicId || null,
    )
  ) {
    return NextResponse.json(
      { message: "Ảnh bìa không hợp lệ." },
      { status: 400 },
    );
  }

  const session = await getServerSession(authOptions);
  const authorId = Number(session?.user?.id);

  const existing = await prisma.newsArticle.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { message: "Đường dẫn bài viết đã tồn tại." },
      { status: 409 },
    );
  }

  const article = await prisma.newsArticle.create({
    data: {
      ...parsed.data,
      content: parsed.data.content as Prisma.InputJsonValue,
      coverImageUrl: parsed.data.coverImageUrl || null,
      coverImagePublicId: parsed.data.coverImagePublicId || null,
      coverImageAlt: parsed.data.coverImageAlt || null,
      publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
      ...(Number.isSafeInteger(authorId) && authorId > 0 ? { authorId } : {}),
    },
    select: { id: true, slug: true },
  });

  return NextResponse.json(
    { message: "Tạo bài viết thành công.", article },
    { status: 201 },
  );
}
