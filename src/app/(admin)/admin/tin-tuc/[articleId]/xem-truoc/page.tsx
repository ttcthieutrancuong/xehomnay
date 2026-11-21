import { NewsArticleContent } from "@/features/news/components/news-article-content";
import { prisma } from "@/server/prisma";
import { Container, Paper, Stack, Text, Title } from "@mantine/core";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Xem trước bài viết",
  robots: { index: false, follow: false },
};

export default async function PreviewNewsArticlePage({
  params,
}: Readonly<{ params: Promise<{ articleId: string }> }>) {
  const { articleId } = await params;
  const id = Number(articleId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const article = await prisma.newsArticle.findFirst({
    where: { id, deletedAt: null },
  });
  if (!article) notFound();
  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Text size="sm" c="dimmed">
          BẢN XEM TRƯỚC · Chỉ quản trị viên nhìn thấy
        </Text>
        <Link href={`/admin/tin-tuc/${id}/chinh-sua`}>
          ← Quay lại chỉnh sửa
        </Link>
        <Stack gap="sm">
          <Text size="sm" c="dimmed">
            {article.category}
          </Text>
          <Title order={1}>{article.title}</Title>
          <Text c="dimmed" size="lg">
            {article.excerpt}
          </Text>
        </Stack>
        {article.coverImageUrl && (
          <Image
            src={article.coverImageUrl}
            alt={article.coverImageAlt || article.title}
            width={1200}
            height={640}
            sizes="(max-width: 768px) 100vw, 960px"
            style={{
              width: "100%",
              height: "auto",
              maxHeight: 480,
              objectFit: "cover",
              borderRadius: 16,
            }}
          />
        )}
        <Paper withBorder radius="lg" p={{ base: "md", md: "xl" }}>
          <NewsArticleContent content={article.content} />
        </Paper>
      </Stack>
    </Container>
  );
}
