import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { FeaturedCarsSlider } from "@/features/cars/components/featured-cars-slider";
import { RentalProcessTimeline } from "@/features/cars/components/rental-process-timeline";
import { getPublicCars } from "@/features/cars/server/get-public-cars";
import type { PublicCategory } from "@/features/categories/server/get-public-categories";
import { getPublicCategories } from "@/features/categories/server/get-public-categories";
import {
  getCategoryAnchorId,
  getCategoryKey,
} from "@/features/categories/utils/category-links";
import { createPageMetadata } from "@/lib/seo";
import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  IconArrowRight,
  IconPhone,
  IconPointFilled,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";

export const metadata: Metadata = createPageMetadata({
  title: "Dịch vụ thuê xe theo nhu cầu",
  description:
    "Chọn dịch vụ thuê xe theo lịch trình và số hành khách. Xem các mẫu xe, tham khảo giá và liên hệ Today Travel để được tư vấn.",
  pathname: "/",
});

const sectionPadding = { base: 48, md: 72 };

const servicePresentation: Record<string, string> = {
  "xe-du-lich":
    "Cho chuyến đi gia đình, nhóm bạn, tham quan hoặc về quê cuối tuần.",
  "xe-van-phong":
    "Đưa đón sân bay, đi công tác và phục vụ nhu cầu di chuyển của doanh nghiệp.",
  "xe-cuoi-hoi":
    "Phương tiện cho lễ cưới, lễ hỏi và những dịp quan trọng của gia đình.",
  "xe-thang":
    "Phục vụ lịch trình đưa đón thường xuyên của cá nhân hoặc doanh nghiệp.",
  "xe-tu-lai":
    "Chủ động cầm lái và sắp xếp thời gian theo kế hoạch riêng của bạn.",
  "xe-vip":
    "Dành cho nhu cầu đón tiếp đối tác, tham dự sự kiện và những chuyến đi cần sự chỉn chu.",
};

function getServicePresentation(category: PublicCategory) {
  return (
    category.description?.trim() ||
    servicePresentation[getCategoryKey(category.name)] ||
    `Tìm hiểu dịch vụ ${category.name.toLocaleLowerCase("vi-VN")} phù hợp với lịch trình và nhu cầu của bạn.`
  );
}

function SectionBadge({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Badge
      color="blue"
      variant="light"
      radius="xl"
      size="md"
      tt="none"
      leftSection={<IconPointFilled size={11} />}
    >
      {children}
    </Badge>
  );
}

export default async function HomePage() {
  const [categories, cars] = await Promise.all([
    getPublicCategories(),
    getPublicCars(),
  ]);
  const businessStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "CÔNG TY TNHH ĐẦU TƯ THƯƠNG MẠI VÀ DU LỊCH TODAY",
    alternateName: "xehomnay.com",
    url: "https://xehomnay.com",
    logo: "https://xehomnay.com/icon.svg",
    email: "thuexe@todaytravel.vn",
    telephone: "+84852342525",
    identifier: {
      "@type": "PropertyValue",
      propertyID: "Mã số doanh nghiệp",
      value: "0108648082",
    },
    address: [
      {
        "@type": "PostalAddress",
        streetAddress: "Số 10, ngõ 253 Nguyễn Khang",
        addressLocality: "Phường Yên Hòa, Hà Nội",
        addressCountry: "VN",
      },
      {
        "@type": "PostalAddress",
        streetAddress: "Thôn Thương Am",
        addressLocality: "Phường Hà Nam, Ninh Bình",
        addressCountry: "VN",
      },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Dịch vụ cho thuê xe",
      itemListElement: categories.map((category) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: category.name },
      })),
    },
  };

  return (
    <Box component="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(businessStructuredData).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />

      <Box
        component="section"
        className="page-hero"
        pos="relative"
        style={{
          minHeight: "calc(100svh - 80px)",
          overflow: "hidden",
          background: "#082b55",
        }}
      >
        <Image
          src="/images/banner/banner.png"
          alt=""
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "35% center" }}
        />
        <Box
          pos="absolute"
          inset={0}
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(90deg, rgba(5, 25, 51, .86) 0%, rgba(5, 25, 51, .66) 48%, rgba(5, 25, 51, .2) 100%), linear-gradient(0deg, rgba(5, 25, 51, .24), transparent 45%)",
          }}
        />
        <Container
          size="xl"
          px={{ base: "md", sm: "xl" }}
          py={{ base: 72, md: 96 }}
          pos="relative"
          w="100%"
          style={{
            zIndex: 1,
            minHeight: "calc(100svh - 80px)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Stack
            gap="md"
            maw={660}
            w="100%"
            align="flex-start"
            className="motion-enter"
          >
            <SectionBadge>Dịch vụ thuê xe · Today Travel</SectionBadge>
            <Title
              order={1}
              size="h1"
              c="white"
              style={{
                fontSize: "clamp(2.25rem, 4.2vw, 3.75rem)",
                lineHeight: 1.12,
                letterSpacing: "-0.035em",
              }}
            >
              Chọn xe phù hợp.
              <br />
              <Box
                component="span"
                c="blue.2"
                style={{ fontSize: "inherit", fontWeight: "inherit" }}
              >
                An tâm lên đường.
              </Box>
            </Title>
            <Text c="gray.0" size="md" maw={540} lh={1.75}>
              Tìm dịch vụ và mẫu xe theo lịch trình, số hành khách và hình thức
              thuê. Cần thêm thông tin? Today Travel sẵn sàng trao đổi cùng bạn.
            </Text>
            <Group mt="xs" gap="sm">
              <Button
                component="a"
                href="#dich-vu"
                size="md"
                rightSection={<IconArrowRight size={17} />}
              >
                Chọn dịch vụ
              </Button>
              <Button
                component="a"
                href="#cach-thue-xe"
                size="md"
                variant="default"
              >
                Cách thuê xe
              </Button>
            </Group>
            <Group gap="xs" mt="xs" wrap="wrap">
              <IconPhone size={16} color="var(--mantine-color-blue-2)" />
              <Text size="sm" c="gray.1">
                Tư vấn nhanh:
              </Text>
              <Text
                component="a"
                href="tel:+84852342525"
                size="sm"
                fw={600}
                c="white"
              >
                085.234.2525
              </Text>
              <Text size="sm" c="gray.1">
                ·
              </Text>
              <Text
                component="a"
                href="tel:+84912112878"
                size="sm"
                fw={600}
                c="white"
              >
                0912 112 878
              </Text>
            </Group>
          </Stack>
        </Container>
      </Box>

      <Box component="section" id="dich-vu" py={sectionPadding}>
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Box mb={36}>
            <PublicSectionHeading
              eyebrow="Dịch vụ"
              title={<>Bạn cần xe cho dịp nào?</>}
              description="Chọn mục đích sử dụng trước, rồi xem các mẫu xe đang phù hợp với từng dịch vụ."
            />
          </Box>

          <SimpleGrid
            className="reveal-grid"
            cols={{ base: 1, sm: 2, lg: 3 }}
            spacing="md"
          >
            {categories.length > 0 ? (
              categories.map((category) => {
                const description = getServicePresentation(category);

                return (
                  <Card
                    component="a"
                    className="interactive-card"
                    href={`/dich-vu/${category.id}`}
                    id={getCategoryAnchorId(category.id)}
                    key={category.id}
                    padding="lg"
                    radius="lg"
                    withBorder
                    shadow="xs"
                    style={{
                      display: "flex",
                      minHeight: 210,
                      flexDirection: "column",
                      color: "inherit",
                      textDecoration: "none",
                    }}
                  >
                    <Title order={3} size="h3">
                      {category.name}
                    </Title>
                    <Text c="dimmed" mt="xs" lh={1.65} size="sm" lineClamp={3}>
                      {description}
                    </Text>
                    <Text size="sm" fw={700} c="blue.7" mt="auto" pt="md">
                      Xem xe phù hợp <IconArrowRight size={15} />
                    </Text>
                  </Card>
                );
              })
            ) : (
              <Text c="dimmed" size="sm">
                Hiện chưa có dịch vụ nào được mở.
              </Text>
            )}
          </SimpleGrid>
        </Container>
      </Box>

      <FeaturedCarsSlider sectionPadding={sectionPadding} cars={cars} />

      <Box
        component="section"
        id="cach-thue-xe"
        py={sectionPadding}
        bg="gray.0"
      >
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Box mb={36}>
            <PublicSectionHeading
              eyebrow="Cách thuê xe"
              title={<>Quy trình thuê xe, rõ ràng từng bước</>}
              description="Từ lúc chia sẻ lịch trình đến khi xác nhận xe, bạn luôn biết bước tiếp theo là gì."
            />
          </Box>
          <RentalProcessTimeline />
        </Container>
      </Box>

      <Box
        component="section"
        id="lien-he"
        py={{ base: 56, md: 72 }}
        bg="blue.9"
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
              eyebrow="Cần tư vấn thuê xe?"
              title="Có lịch trình? Cùng chọn xe phù hợp."
              description="Cho chúng tôi biết ngày đi, điểm đón và số hành khách để bắt đầu trao đổi."
            />
            <Group gap="sm" wrap="wrap">
              <Button
                component="a"
                href="tel:+84852342525"
                size="md"
                variant="white"
                color="blue"
                leftSection={<IconPhone size={18} />}
              >
                Gọi 085.234.2525
              </Button>
              <Button
                component="a"
                href="/lien-he"
                size="md"
                variant="default"
                rightSection={<IconArrowRight size={17} />}
              >
                Gửi yêu cầu tư vấn
              </Button>
            </Group>
          </Group>
        </Container>
      </Box>
    </Box>
  );
}
