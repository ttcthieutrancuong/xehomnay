import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { NewsArticleForm } from "@/features/news/components/news-article-form";
import type { NewsArticleInput } from "@/features/news/schemas/news-article.schema";
import { prisma } from "@/server/prisma";
import { Stack } from "@mantine/core";
import { notFound } from "next/navigation";

type PageProps = Readonly<{ params: Promise<{ articleId: string }> }>;

async function getArticle(params: PageProps["params"]) {
  const { articleId } = await params;
  const id = Number(articleId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const article = await prisma.newsArticle.findFirst({
    where: { id, deletedAt: null },
  });
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: PageProps) {
  const article = await getArticle(params);
  return { title: `Chỉnh sửa ${article.title}` };
}

export default async function EditNewsArticlePage({ params }: PageProps) {
  const article = await getArticle(params);
  const initialValues: NewsArticleInput = {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    seoTitle: article.seoTitle ?? "",
    seoDescription: article.seoDescription ?? "",
    category: article.category,
    content: article.content as Record<string, unknown>,
    coverImageUrl: article.coverImageUrl ?? "",
    coverImagePublicId: article.coverImagePublicId ?? "",
    coverImageAlt: article.coverImageAlt ?? "",
    status: article.status,
    isFeatured: article.isFeatured,
  };

  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref={`/admin/tin-tuc/${article.id}`}
        items={[
          { label: "Tin tức", href: "/admin/tin-tuc" },
          { label: article.title, href: `/admin/tin-tuc/${article.id}` },
          { label: "Chỉnh sửa" },
        ]}
      />
      <AdminPageHeader
        title="Chỉnh sửa bài viết"
        description="Cập nhật nội dung, ảnh bìa, SEO và trạng thái xuất bản."
      />
      <NewsArticleForm
        mode="edit"
        articleId={article.id}
        initialValues={initialValues}
      />
    </Stack>
  );
}
