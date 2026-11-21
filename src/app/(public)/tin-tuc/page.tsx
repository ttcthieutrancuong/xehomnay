import { PageIntro } from "@/components/common/page-intro";
import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { NewsArticleCard } from "@/features/news/components/news-article-card";
import { getPublicNewsArticles } from "@/features/news/server/public-news";
import { createPageMetadata } from "@/lib/seo";
import {
  Badge,
  Box,
  Button,
  Container,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconArrowRight, IconNews } from "@tabler/icons-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = createPageMetadata({
  title: "Tin tức và cẩm nang thuê xe",
  description:
    "Kinh nghiệm thuê xe, cẩm nang di chuyển và thông tin hữu ích cho mỗi hành trình.",
  pathname: "/tin-tuc",
});

export default async function NewsPage() {
  const articles = await getPublicNewsArticles();
  const featuredArticle =
    articles.find((article) => article.isFeatured) ?? articles[0];
  const otherArticles = articles.filter(
    (article) => article.id !== featuredArticle?.id,
  );

  return (
    <Box component="main">
      <PageIntro
        currentPage="Tin tức"
        eyebrow="Tin tức & cẩm nang"
        title={
          <>
            Cẩm nang thuê xe
            <br />
            <Box
              component="span"
              c="blue.6"
              style={{ fontSize: "inherit", fontWeight: "inherit" }}
            >
              cho từng chuyến đi.
            </Box>
          </>
        }
        description="Kinh nghiệm thuê xe và gợi ý chuẩn bị cho chuyến đi từ Today Travel."
      />

      {featuredArticle ? (
        <>
          <Box component="section" py={{ base: 48, md: 72 }}>
            <Container size="xl" px={{ base: "md", sm: "xl" }}>
              <Box mb="lg">
                <PublicSectionHeading
                  eyebrow="Bài viết nổi bật"
                  title="Đọc nhanh, chuẩn bị tốt hơn"
                />
              </Box>
              <Paper
                withBorder
                radius="xl"
                p={{ base: "sm", md: "md" }}
                shadow="xs"
              >
                <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
                  <Link
                    href={`/tin-tuc/${featuredArticle.slug}`}
                    aria-label={`Đọc bài: ${featuredArticle.title}`}
                    style={{ textDecoration: "none" }}
                  >
                    <Box
                      pos="relative"
                      mih={{ base: 240, md: 380 }}
                      bg="gray.1"
                      style={{ overflow: "hidden", borderRadius: 16 }}
                    >
                      {featuredArticle.coverImageUrl ? (
                        <Image
                          src={featuredArticle.coverImageUrl}
                          alt={
                            featuredArticle.coverImageAlt ||
                            featuredArticle.title
                          }
                          fill
                          priority
                          sizes="(max-width: 768px) 100vw, 55vw"
                          style={{ objectFit: "cover" }}
                        />
                      ) : (
                        <Group
                          justify="center"
                          align="center"
                          h="100%"
                          c="gray.5"
                        >
                          <IconNews size={54} stroke={1.4} />
                        </Group>
                      )}
                    </Box>
                  </Link>
                  <Stack justify="center" gap="md" p={{ base: "sm", md: "xl" }}>
                    <Badge
                      color="blue"
                      variant="light"
                      radius="xl"
                      tt="none"
                      w="fit-content"
                    >
                      {featuredArticle.category}
                    </Badge>
                    <Title order={3} size="h2" c="blue.9" lh={1.25}>
                      {featuredArticle.title}
                    </Title>
                    <Text c="dimmed" lh={1.75} lineClamp={4}>
                      {featuredArticle.excerpt}
                    </Text>
                    <Link
                      href={`/tin-tuc/${featuredArticle.slug}`}
                      style={{ textDecoration: "none" }}
                    >
                      <Button
                        rightSection={<IconArrowRight size={17} />}
                        w="fit-content"
                      >
                        Đọc bài viết
                      </Button>
                    </Link>
                  </Stack>
                </SimpleGrid>
              </Paper>
            </Container>
          </Box>

          {otherArticles.length > 0 && (
            <Box
              component="section"
              py={{ base: 48, md: 72 }}
              style={{ background: "#f4f8fc" }}
            >
              <Container size="xl" px={{ base: "md", sm: "xl" }}>
                <Group
                  justify="space-between"
                  align="flex-end"
                  gap="lg"
                  mb="xl"
                  wrap="wrap"
                >
                  <PublicSectionHeading
                    eyebrow="Tin mới"
                    title="Bài viết mới"
                  />
                  <Link href="/#dich-vu" style={{ textDecoration: "none" }}>
                    <Button
                      variant="light"
                      rightSection={<IconArrowRight size={16} />}
                    >
                      Xem dịch vụ thuê xe
                    </Button>
                  </Link>
                </Group>
                <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
                  {otherArticles.map((article) => (
                    <NewsArticleCard key={article.id} article={article} />
                  ))}
                </SimpleGrid>
              </Container>
            </Box>
          )}
        </>
      ) : (
        <Container size="md" py={{ base: 56, md: 88 }}>
          <Paper withBorder radius="xl" p={{ base: "xl", md: 48 }} ta="center">
            <Stack align="center" gap="md">
              <IconNews size={42} color="var(--mantine-color-blue-6)" />
              <Title order={2} c="blue.9">
                Bài viết sẽ sớm được cập nhật
              </Title>
              <Text c="dimmed">
                Hiện chưa có bài viết. Trong lúc chờ đợi, bạn có thể xem các
                dịch vụ thuê xe.
              </Text>
              <Link href="/#dich-vu" style={{ textDecoration: "none" }}>
                <Button>Xem dịch vụ thuê xe</Button>
              </Link>
            </Stack>
          </Paper>
        </Container>
      )}
    </Box>
  );
}
