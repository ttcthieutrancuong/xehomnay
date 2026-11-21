import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import { newsArticleSchema } from "@/features/news/schemas/news-article.schema";
import { Prisma } from "@/generated/prisma/client";
import { isValidManagedImageAsset } from "@/server/cloudinary";
import { prisma } from "@/server/prisma";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ articleId: string }> };

async function parseArticleId(params: RouteContext["params"]) {
  const { articleId } = await params;
  const id = Number(articleId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const authError = await requireAdminApi();
  if (authError) return authError;
  const id = await parseArticleId(params);
  if (!id)
    return NextResponse.json(
      { message: "Bài viết không hợp lệ." },
      { status: 400 },
    );

  const article = await prisma.newsArticle.findFirst({
    where: { id, deletedAt: null },
    include: { author: { select: { name: true, email: true } } },
  });
  if (!article)
    return NextResponse.json(
      { message: "Không tìm thấy bài viết." },
      { status: 404 },
    );
  return NextResponse.json({ article });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const authError = await requireAdminApi();
  if (authError) return authError;
  const id = await parseArticleId(params);
  if (!id)
    return NextResponse.json(
      { message: "Bài viết không hợp lệ." },
      { status: 400 },
    );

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

  const existing = await prisma.newsArticle.findFirst({
    where: { id, deletedAt: null },
    select: { id: true, slug: true, status: true, publishedAt: true },
  });
  if (!existing)
    return NextResponse.json(
      { message: "Không tìm thấy bài viết." },
      { status: 404 },
    );

  const duplicate = await prisma.newsArticle.findFirst({
    where: { id: { not: id }, slug: parsed.data.slug },
    select: { id: true },
  });
  if (duplicate)
    return NextResponse.json(
      { message: "Đường dẫn bài viết đã tồn tại." },
      { status: 409 },
    );

  const publishedAt =
    parsed.data.status !== "PUBLISHED"
      ? null
      : existing.status === "PUBLISHED" && existing.publishedAt
        ? existing.publishedAt
        : new Date();
  const article = await prisma.newsArticle.update({
    where: { id },
    data: {
      ...parsed.data,
      content: parsed.data.content as Prisma.InputJsonValue,
      coverImageUrl: parsed.data.coverImageUrl || null,
      coverImagePublicId: parsed.data.coverImagePublicId || null,
      coverImageAlt: parsed.data.coverImageAlt || null,
      publishedAt,
    },
    select: { id: true, slug: true },
  });

  return NextResponse.json({
    message: "Cập nhật bài viết thành công.",
    article,
  });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const authError = await requireAdminApi();
  if (authError) return authError;
  const id = await parseArticleId(params);
  if (!id)
    return NextResponse.json(
      { message: "Bài viết không hợp lệ." },
      { status: 400 },
    );

  const result = await prisma.newsArticle.updateMany({
    where: { id, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (!result.count)
    return NextResponse.json(
      { message: "Không tìm thấy bài viết." },
      { status: 404 },
    );
  return NextResponse.json({ message: "Xóa bài viết thành công." });
}
