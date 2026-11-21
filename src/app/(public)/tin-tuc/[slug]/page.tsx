import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { NewsArticleCard } from "@/features/news/components/news-article-card";
import { NewsArticleContent } from "@/features/news/components/news-article-content";
import {
  getPublicNewsArticle,
  getPublicNewsArticles,
} from "@/features/news/server/public-news";
import { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import { SITE_URL } from "@/lib/constants";
import { createPageMetadata, serializeJsonLd } from "@/lib/seo";
import {
  Anchor,
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  GridCol,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconArrowLeft, IconNews, IconPhone } from "@tabler/icons-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type NewsArticlePageProps = Readonly<{ params: Promise<{ slug: string }> }>;

export async function generateMetadata({
  params,
}: NewsArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicNewsArticle(slug);
  if (!article)
    return {
      title: "Không tìm thấy bài viết",
      robots: { index: false, follow: false },
    };
  return createPageMetadata({
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    pathname: `/tin-tuc/${article.slug}`,
    type: "article",
    ...(article.coverImageUrl
      ? {
          image: {
            url: article.coverImageUrl,
            alt: article.coverImageAlt || article.title,
          },
        }
      : {}),
  });
}

export default async function NewsArticlePage({
  params,
}: NewsArticlePageProps) {
  const { slug } = await params;
  const [article, articles] = await Promise.all([
    getPublicNewsArticle(slug),
    getPublicNewsArticles(5),
  ]);
  const settings = await getSiteSettings();
  if (!article) notFound();
  const relatedArticles = articles
    .filter((item) => item.id !== article.id)
    .slice(0, 2);
  const publishedDate = article.publishedAt
    ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "long" }).format(
        article.publishedAt,
      )
    : null;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    articleSection: article.category,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    mainEntityOfPage: `${SITE_URL}/tin-tuc/${article.slug}`,
    ...(article.coverImageUrl ? { image: [article.coverImageUrl] } : {}),
    author: article.author?.name
      ? { "@type": "Person", name: article.author.name }
      : { "@type": "Organization", name: "Today Travel" },
    publisher: {
      "@type": "Organization",
      name: "Today Travel",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.svg` },
    },
  };

  return (
    <Box component="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <Box
        component="section"
        py={{ base: 36, md: 56 }}
        style={{ background: "#f4f8fc" }}
      >
        <Container size="lg" px={{ base: "md", sm: "xl" }}>
          <Breadcrumbs mb="xl" c="dimmed" separator="/">
            <Anchor href="/" size="sm" c="dimmed" underline="hover">
              Trang chủ
            </Anchor>
            <Anchor href="/tin-tuc" size="sm" c="dimmed" underline="hover">
              Tin tức
            </Anchor>
            <Text size="sm" c="blue.8" fw={600} lineClamp={1}>
              {article.category}
            </Text>
          </Breadcrumbs>
          <Stack gap="md" maw={900}>
            <Badge
              color="blue"
              variant="light"
              radius="xl"
              tt="none"
              w="fit-content"
            >
              {article.category}
            </Badge>
            <Title
              order={1}
              c="blue.9"
              lh={1.18}
              style={{
                fontSize: "clamp(2rem, 4.2vw, 3.25rem)",
                letterSpacing: "-0.035em",
                textWrap: "balance",
              }}
            >
              {article.title}
            </Title>
            <Text size="lg" c="dimmed" lh={1.75} maw={760}>
              {article.excerpt}
            </Text>
            {publishedDate && (
              <Text size="sm" c="dimmed">
                {publishedDate}
                {article.author?.name ? ` · ${article.author.name}` : ""}
              </Text>
            )}
          </Stack>
        </Container>
      </Box>

      <Container
        size="lg"
        px={{ base: "md", sm: "xl" }}
        py={{ base: 32, md: 48 }}
      >
        {article.coverImageUrl ? (
          <Box
            pos="relative"
            h="clamp(240px, 42vw, 480px)"
            bg="gray.1"
            style={{ overflow: "hidden", borderRadius: 24 }}
          >
            <Image
              src={article.coverImageUrl}
              alt={article.coverImageAlt || article.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 960px"
              style={{ objectFit: "cover" }}
            />
          </Box>
        ) : (
          <Paper withBorder radius="xl" h={260} bg="gray.0">
            <Group justify="center" align="center" h="100%" c="gray.5">
              <IconNews size={56} stroke={1.4} />
            </Group>
          </Paper>
        )}

        <Grid gap={{ base: 32, md: 56 }} mt={{ base: 32, md: 48 }}>
          <GridCol span={{ base: 12, md: 8 }}>
            <Stack gap="lg">
              <Box className="news-article-body">
                <NewsArticleContent content={article.content} />
              </Box>
              <Link
                href="/tin-tuc"
                style={{ textDecoration: "none", width: "fit-content" }}
              >
                <Button
                  variant="light"
                  leftSection={<IconArrowLeft size={16} />}
                >
                  Quay lại tin tức
                </Button>
              </Link>
            </Stack>
          </GridCol>
          <GridCol span={{ base: 12, md: 4 }}>
            <Stack
              gap="md"
              className="news-article-contact-card"
              style={{ position: "sticky", top: 104 }}
            >
              <Paper withBorder radius="lg" p="lg" bg="blue.0">
                <Stack gap="sm">
                  <Text fw={700} c="blue.9">
                    Đang cần thuê xe?
                  </Text>
                  <Text size="sm" c="dimmed" lh={1.65}>
                    Gửi lịch trình để được tư vấn xe phù hợp.
                  </Text>
                  <Button
                    component="a"
                    href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
                    leftSection={<IconPhone size={16} />}
                    fullWidth
                  >
                    {settings.phonePrimary}
                  </Button>
                  <Button
                    component="a"
                    href={settings.zaloUrl}
                    target="_blank"
                    rel="noreferrer"
                    variant="light"
                    fullWidth
                  >
                    Nhắn qua Zalo
                  </Button>
                  <Link href="/#dich-vu" style={{ textDecoration: "none" }}>
                    <Button variant="default" fullWidth>
                      Xem dịch vụ
                    </Button>
                  </Link>
                </Stack>
              </Paper>
            </Stack>
          </GridCol>
        </Grid>
      </Container>

      {relatedArticles.length > 0 && (
        <Box component="section" py={{ base: 48, md: 72 }} bg="gray.0">
          <Container size="xl" px={{ base: "md", sm: "xl" }}>
            <Box mb="xl">
              <PublicSectionHeading
                eyebrow="Đọc tiếp"
                title="Bài viết liên quan"
              />
            </Box>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              {relatedArticles.map((relatedArticle) => (
                <NewsArticleCard
                  key={relatedArticle.id}
                  article={relatedArticle}
                />
              ))}
            </SimpleGrid>
          </Container>
        </Box>
      )}
    </Box>
  );
}
