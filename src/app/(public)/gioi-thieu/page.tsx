import { PageIntro } from "@/components/common/page-intro";
import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { getPublicCategories } from "@/features/categories/server/get-public-categories";
import { getCategoryHref } from "@/features/categories/utils/category-links";
import {
  LegalDocumentsGallery,
  type LegalDocument,
} from "@/features/company/components/legal-documents-gallery";
import { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import { createPageMetadata } from "@/lib/seo";
import {
  Box,
  Button,
  Card,
  Container,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconArrowRight,
  IconBuilding,
  IconCheck,
  IconPhone,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = createPageMetadata({
  title: "Giới thiệu Today Travel",
  description:
    "Tìm hiểu Today Travel, đơn vị vận hành xehomnay.com, dịch vụ thuê xe và hồ sơ pháp lý doanh nghiệp.",
  pathname: "/gioi-thieu",
});

const legalDocuments: LegalDocument[] = [
  {
    title: "Giấy chứng nhận đăng ký doanh nghiệp",
    description: "Công ty TNHH Đầu tư Thương mại và Du lịch Today.",
    src: "/images/legal-documents/dang-ky-kinh-danh-cty-today-scaled.jpg",
    alt: "Ảnh giấy chứng nhận đăng ký doanh nghiệp của Công ty Today",
  },
  {
    title: "Giấy phép kinh doanh vận tải bằng xe ô tô",
    description: "Giấy phép số 8198/GPKDVT, cấp lần thứ nhất.",
    src: "/images/legal-documents/giay-phep-kinh-doanh-cty-today.jpg",
    alt: "Ảnh giấy phép kinh doanh vận tải bằng xe ô tô của Công ty Today",
  },
];

export default async function AboutPage() {
  const [categories, settings] = await Promise.all([
    getPublicCategories(),
    getSiteSettings(),
  ]);

  return (
    <Box component="main">
      <PageIntro
        currentPage="Giới thiệu"
        eyebrow="Giới thiệu Today Travel"
        title={
          <>
            Cùng bạn trên mọi
            <br />
            <Box
              component="span"
              c="blue.6"
              style={{ fontSize: "inherit", fontWeight: "inherit" }}
            >
              nẻo đường.
            </Box>
          </>
        }
        description="xehomnay.com giúp bạn tìm hiểu dịch vụ thuê xe của Today Travel, xem thông tin xe và gửi yêu cầu tư vấn theo lịch trình."
      />

      <Box component="section" py={{ base: 48, md: 72 }}>
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing={{ base: 28, md: 48 }}>
            <Stack justify="center" gap="md" maw={620}>
              <PublicSectionHeading
                eyebrow="Đơn vị vận hành"
                title="Today Travel và xehomnay.com"
                description="Công ty TNHH Đầu tư Thương mại và Du lịch Today cung cấp dịch vụ thuê xe và du lịch. Website là nơi bạn xem dịch vụ, tham khảo xe và kết nối với đội ngũ tư vấn."
              />
              <Text c="dimmed" lh={1.75}>
                Khi liên hệ, bạn có thể chia sẻ ngày đi, điểm đón, điểm đến và
                số hành khách để được trao đổi phương án phù hợp.
              </Text>
            </Stack>

            <Paper
              withBorder
              radius="xl"
              p={{ base: "lg", md: "xl" }}
              bg="blue.0"
              style={{ alignSelf: "center" }}
            >
              <Stack gap="lg">
                <ThemeIcon size={52} radius="md" variant="light">
                  <IconBuilding size={26} />
                </ThemeIcon>
                <Box>
                  <Text size="xs" fw={700} c="blue.7" tt="uppercase" lts={1}>
                    Thông tin doanh nghiệp
                  </Text>
                  <Title order={2} size="h4" c="blue.9" mt="xs" lh={1.45}>
                    Công ty TNHH Đầu tư Thương mại và Du lịch Today
                  </Title>
                </Box>
                <Divider color="blue.2" />
                <Group gap="xs" wrap="nowrap">
                  <ThemeIcon size={34} radius="xl" variant="light" color="blue">
                    <IconCheck size={18} />
                  </ThemeIcon>
                  <Text size="sm" c="blue.9" fw={600}>
                    Mã số doanh nghiệp: 0108648082
                  </Text>
                </Group>
              </Stack>
            </Paper>
          </SimpleGrid>
        </Container>
      </Box>

      <Box
        component="section"
        py={{ base: 48, md: 72 }}
        style={{ background: "#f4f8fc" }}
      >
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Stack gap="xl">
            <PublicSectionHeading
              eyebrow="Dịch vụ thuê xe"
              title="Bắt đầu từ nhu cầu chuyến đi"
              description="Chọn dịch vụ để xem các mẫu xe, thông tin và lựa chọn phù hợp."
            />
            <SimpleGrid
              className="reveal-grid"
              cols={{ base: 1, sm: 2, lg: 3 }}
              spacing="md"
            >
              {categories.length > 0 ? (
                categories.map((category) => (
                  <Link
                    key={category.id}
                    href={getCategoryHref(category)}
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    <Card
                      component="article"
                      className="interactive-card"
                      withBorder
                      radius="lg"
                      p="lg"
                      h="100%"
                      mih={150}
                    >
                      <Stack gap="sm" h="100%">
                        <Title order={3} size="h4" c="blue.9">
                          {category.name}
                        </Title>
                        {category.description && (
                          <Text size="sm" c="dimmed" lh={1.65} lineClamp={2}>
                            {category.description}
                          </Text>
                        )}
                        <Text size="sm" fw={700} c="blue.7" mt="auto">
                          Xem xe phù hợp <IconArrowRight size={15} />
                        </Text>
                      </Stack>
                    </Card>
                  </Link>
                ))
              ) : (
                <Text c="dimmed" size="sm">
                  Vui lòng liên hệ để được tư vấn dịch vụ hiện có.
                </Text>
              )}
            </SimpleGrid>
          </Stack>
        </Container>
      </Box>

      <Box component="section" py={{ base: 48, md: 72 }}>
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Stack gap="xl">
            <PublicSectionHeading
              eyebrow="Minh bạch thông tin"
              title="Hồ sơ pháp lý doanh nghiệp"
              description="Xem giấy đăng ký doanh nghiệp và giấy phép kinh doanh vận tải của Today Travel."
            />
            <LegalDocumentsGallery documents={legalDocuments} />
          </Stack>
        </Container>
      </Box>

      <Box
        component="section"
        py={{ base: 40, md: 56 }}
        c="white"
        style={{
          background:
            "radial-gradient(circle at 88% 20%, rgba(85,184,255,.24), transparent 28%), linear-gradient(120deg, #082b55, #1256bd)",
        }}
      >
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Group justify="space-between" align="center" gap="xl">
            <PublicSectionHeading
              color="white"
              eyebrow="Today Travel · xehomnay.com"
              title="Đang lên kế hoạch thuê xe?"
              description="Gửi lịch trình hoặc gọi trực tiếp để được tư vấn."
            />
            <Group gap="sm" wrap="wrap">
              <Button
                component="a"
                href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
                size="md"
                variant="white"
                color="blue"
                leftSection={<IconPhone size={17} />}
              >
                Gọi tư vấn
              </Button>
              <Link href="/#dich-vu" style={{ textDecoration: "none" }}>
                <Button
                  size="md"
                  variant="default"
                  rightSection={<IconArrowRight size={17} />}
                >
                  Xem dịch vụ
                </Button>
              </Link>
            </Group>
          </Group>
        </Container>
      </Box>
    </Box>
  );
}
