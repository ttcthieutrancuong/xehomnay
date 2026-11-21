import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { NewsArticleContent } from "@/features/news/components/news-article-content";
import { NewsArticleDeleteButton } from "@/features/news/components/news-article-delete-button";
import { prisma } from "@/server/prisma";
import {
  Badge,
  Button,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
} from "@mantine/core";
import { IconExternalLink, IconEye, IconPencil } from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

type PageProps = Readonly<{ params: Promise<{ articleId: string }> }>;
const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "long",
  timeStyle: "short",
});
const statusLabels = {
  DRAFT: { label: "Bản nháp", color: "gray" },
  PUBLISHED: { label: "Đã đăng", color: "teal" },
  ARCHIVED: { label: "Đã lưu trữ", color: "orange" },
} as const;

async function getArticle(params: PageProps["params"]) {
  const { articleId } = await params;
  const id = Number(articleId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const article = await prisma.newsArticle.findFirst({
    where: { id, deletedAt: null },
    include: { author: { select: { name: true, email: true } } },
  });
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: PageProps) {
  const article = await getArticle(params);
  return { title: article.title };
}

export default async function NewsArticleDetailPage({ params }: PageProps) {
  const article = await getArticle(params);
  const status = statusLabels[article.status];
  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref="/admin/tin-tuc"
        items={[
          { label: "Tin tức", href: "/admin/tin-tuc" },
          { label: article.title },
        ]}
      />
      <AdminPageHeader
        title={article.title}
        description="Trạng thái xuất bản, nội dung và thông tin tối ưu tìm kiếm."
        actions={
          <Group gap="sm">
            <Link
              href={`/admin/tin-tuc/${article.id}/xem-truoc`}
              style={{ textDecoration: "none" }}
            >
              <Button variant="default" leftSection={<IconEye size={16} />}>
                Xem trước
              </Button>
            </Link>
            {article.status === "PUBLISHED" && (
              <Link
                href={`/tin-tuc/${article.slug}`}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: "none" }}
              >
                <Button
                  variant="default"
                  leftSection={<IconExternalLink size={16} />}
                >
                  Xem bài viết
                </Button>
              </Link>
            )}
            <Link
              href={`/admin/tin-tuc/${article.id}/chinh-sua`}
              style={{ textDecoration: "none" }}
            >
              <Button variant="light" leftSection={<IconPencil size={17} />}>
                Chỉnh sửa
              </Button>
            </Link>
            <NewsArticleDeleteButton articleId={article.id} />
          </Group>
        }
      />

      <Paper withBorder radius="lg" className="admin-entity-panel">
        <Stack gap="xl">
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Tiêu đề
              </Text>
              <Text fw={650} c="blue.9">
                {article.title}
              </Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Đường dẫn
              </Text>
              <Text fw={500}>/tin-tuc/{article.slug}</Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Tiêu đề SEO
              </Text>
              <Text fw={500}>{article.seoTitle || article.title}</Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Mô tả SEO
              </Text>
              <Text fw={500}>{article.seoDescription || article.excerpt}</Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Chuyên mục
              </Text>
              <Text fw={500}>{article.category}</Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Trạng thái
              </Text>
              <Badge
                color={status.color}
                variant="light"
                w="fit-content"
                radius="xl"
              >
                {status.label}
              </Badge>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Nổi bật
              </Text>
              <Text fw={500}>{article.isFeatured ? "Có" : "Không"}</Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Ngày đăng
              </Text>
              <Text fw={500}>
                {article.publishedAt
                  ? dateFormatter.format(article.publishedAt)
                  : "Chưa đăng"}
              </Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Tác giả
              </Text>
              <Text fw={500}>
                {article.author?.name || article.author?.email || "—"}
              </Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Ngày tạo
              </Text>
              <Text fw={500}>{dateFormatter.format(article.createdAt)}</Text>
            </Stack>
            <Stack gap={6}>
              <Text size="sm" c="dimmed">
                Cập nhật lần cuối
              </Text>
              <Text fw={500}>{dateFormatter.format(article.updatedAt)}</Text>
            </Stack>
          </SimpleGrid>
          <Stack gap={6}>
            <Text size="sm" c="dimmed">
              Mô tả ngắn
            </Text>
            <Text fw={500} lh={1.7}>
              {article.excerpt}
            </Text>
          </Stack>
          {article.coverImageUrl && (
            <Stack gap={8}>
              <Text size="sm" c="dimmed">
                Ảnh bìa
              </Text>
              <Image
                src={article.coverImageUrl}
                alt={article.coverImageAlt || article.title}
                h={300}
                fit="cover"
                radius="md"
              />
            </Stack>
          )}
          <Stack gap="sm">
            <Text size="sm" c="dimmed">
              Nội dung bài viết
            </Text>
            <Paper
              withBorder
              radius="md"
              p={{ base: "md", md: "xl" }}
              bg="white"
            >
              <NewsArticleContent content={article.content} />
            </Paper>
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}
