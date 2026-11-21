import { PageIntro } from "@/components/common/page-intro";
import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { PublicCarCard } from "@/features/cars/components/public-car-card";
import { PublicCarGallery } from "@/features/cars/components/public-car-gallery";
import {
  formatCarName,
  getCarFuelLabel,
  getCarTransmissionLabel,
} from "@/features/cars/constants";
import { getCarImageDeliveryUrl } from "@/features/cars/image-url";
import {
  getPublicCarById,
  getPublicCarsByCategory,
} from "@/features/cars/server/get-public-cars";
import { getCategoryHref } from "@/features/categories/utils/category-links";
import { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import { SITE_URL } from "@/lib/constants";
import { createPageMetadata, serializeJsonLd } from "@/lib/seo";
import {
  Badge,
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
} from "@mantine/core";
import { IconArrowRight, IconPhone } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type PageProps = { params: Promise<{ carId: string }> };
const numberFormatter = new Intl.NumberFormat("vi-VN");

async function getCarFromParams(params: PageProps["params"]) {
  const { carId } = await params;
  const id = Number(carId);
  if (!Number.isSafeInteger(id) || id < 1) return null;
  return getPublicCarById(id);
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const car = await getCarFromParams(params);
  if (!car)
    return {
      title: "Xe",
      robots: { index: false, follow: false },
    };

  const carName = formatCarName(car);
  const primaryImage =
    car.images.find((image) => image.isPrimary) ?? car.images[0];

  return createPageMetadata({
    title: carName,
    description:
      car.description ||
      `${carName}, xe ${car.seatCount} chỗ đời ${car.modelYear}. Liên hệ Today Travel để được tư vấn phương án thuê phù hợp.`,
    pathname: `/xe/${car.id}`,
    ...(primaryImage
      ? {
          image: {
            url: getCarImageDeliveryUrl(primaryImage.url, 1200),
            alt: primaryImage.altText || `Ảnh ${carName}`,
          },
        }
      : {}),
  });
}

function CarDetailValue({
  label,
  value,
}: Readonly<{ label: string; value: string }>) {
  return (
    <Stack gap={4}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      <Text fw={600} c="blue.9" size="sm">
        {value}
      </Text>
    </Stack>
  );
}

export default async function PublicCarDetailPage({ params }: PageProps) {
  const [car, settings] = await Promise.all([
    getCarFromParams(params),
    getSiteSettings(),
  ]);
  if (!car) notFound();

  const carName = formatCarName(car);
  const relatedCars = car.categories[0]
    ? (await getPublicCarsByCategory(car.categories[0].id))
        .filter((relatedCar) => relatedCar.id !== car.id)
        .slice(0, 3)
    : [];
  const primaryImage =
    car.images.find((image) => image.isPrimary) ?? car.images[0];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: carName,
    brand: { "@type": "Brand", name: car.brand },
    model: car.model,
    modelDate: String(car.modelYear),
    vehicleSeatingCapacity: car.seatCount,
    fuelType: getCarFuelLabel(car.fuelType),
    vehicleTransmission: getCarTransmissionLabel(car.transmission),
    url: `${SITE_URL}/xe/${car.id}`,
    ...(car.description ? { description: car.description } : {}),
    ...(primaryImage
      ? { image: getCarImageDeliveryUrl(primaryImage.url, 1200) }
      : {}),
  };

  return (
    <Box component="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PageIntro
        currentPage={carName}
        breadcrumbItems={
          car.categories[0]
            ? [
                {
                  label: car.categories[0].name,
                  href: getCategoryHref(car.categories[0]),
                },
              ]
            : []
        }
        eyebrow="Thông tin xe"
        title={carName}
        description={`Thông số, hình ảnh và giá tham khảo cho xe ${car.seatCount} chỗ đời ${car.modelYear}.`}
      />

      <Box component="section" py={{ base: 48, md: 72 }}>
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <SimpleGrid
            cols={{ base: 1, lg: 2 }}
            spacing={{ base: "xl", lg: 40 }}
          >
            <PublicCarGallery carName={carName} images={car.images} />

            <Stack gap="lg">
              <Paper withBorder radius="lg" p={{ base: "md", sm: "xl" }}>
                <Stack gap="lg">
                  <Group gap="xs">
                    {car.categories.map((category) => (
                      <Link
                        key={category.id}
                        href={getCategoryHref(category)}
                        style={{ textDecoration: "none" }}
                      >
                        <Badge color="blue" variant="light" tt="none" size="md">
                          {category.name}
                        </Badge>
                      </Link>
                    ))}
                    {car.categories.length === 0 && (
                      <Badge color="gray" variant="light" tt="none">
                        Xe cho thuê
                      </Badge>
                    )}
                  </Group>

                  <Card
                    radius="md"
                    p={{ base: "md", sm: "lg" }}
                    bg="blue.0"
                    style={{ border: "1px solid var(--mantine-color-blue-1)" }}
                  >
                    <Group
                      justify="space-between"
                      align="center"
                      gap="sm"
                      wrap="wrap"
                    >
                      <Stack gap={2}>
                        <Text size="xs" c="dimmed">
                          Giá thuê tham khảo
                        </Text>
                        <Text fw={800} c="blue.9" size="xl">
                          {car.dailyPrice === null
                            ? "Liên hệ báo giá"
                            : `${numberFormatter.format(car.dailyPrice)} ₫ / ngày`}
                        </Text>
                      </Stack>
                      <Text size="xs" c="dimmed" maw={220}>
                        Giá cuối cùng được xác nhận theo lịch trình và điều kiện
                        thuê.
                      </Text>
                    </Group>
                  </Card>

                  <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
                    <Button
                      component="a"
                      href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
                      leftSection={<IconPhone size={17} />}
                      fullWidth
                    >
                      Gọi {settings.phonePrimary}
                    </Button>
                    <Button
                      component="a"
                      href={settings.zaloUrl}
                      target="_blank"
                      rel="noreferrer"
                      variant="light"
                      fullWidth
                    >
                      Nhắn Zalo
                    </Button>
                  </SimpleGrid>

                  <Divider />

                  <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="lg">
                    <CarDetailValue
                      label="Số chỗ"
                      value={`${car.seatCount} chỗ`}
                    />
                    <CarDetailValue
                      label="Năm sản xuất"
                      value={String(car.modelYear)}
                    />
                    <CarDetailValue
                      label="Nhiên liệu"
                      value={getCarFuelLabel(car.fuelType)}
                    />
                    <CarDetailValue
                      label="Hộp số"
                      value={getCarTransmissionLabel(car.transmission)}
                    />
                    <CarDetailValue
                      label="Số km đã đi"
                      value={
                        car.mileageKm === null
                          ? "Chưa cập nhật"
                          : `${numberFormatter.format(car.mileageKm)} km`
                      }
                    />
                  </SimpleGrid>

                  {car.description && (
                    <Stack gap="xs">
                      <Text fw={700} c="blue.9">
                        Giới thiệu
                      </Text>
                      <Text
                        size="sm"
                        c="dimmed"
                        lh={1.75}
                        style={{ whiteSpace: "pre-line" }}
                      >
                        {car.description}
                      </Text>
                    </Stack>
                  )}
                </Stack>
              </Paper>
            </Stack>
          </SimpleGrid>
        </Container>
      </Box>

      {relatedCars.length > 0 && (
        <Box component="section" py={{ base: 48, md: 72 }} bg="gray.0">
          <Container size="xl" px={{ base: "md", sm: "xl" }}>
            <Stack gap="lg">
              <Group
                justify="space-between"
                align="flex-end"
                gap="md"
                wrap="wrap"
              >
                <PublicSectionHeading
                  eyebrow="Gợi ý thêm"
                  title="Xe tương tự trong dịch vụ"
                />
                {car.categories[0] && (
                  <Link href={getCategoryHref(car.categories[0])}>
                    <Button
                      variant="subtle"
                      rightSection={<IconArrowRight size={16} />}
                    >
                      Xem tất cả xe
                    </Button>
                  </Link>
                )}
              </Group>
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
                {relatedCars.map((relatedCar) => (
                  <PublicCarCard key={relatedCar.id} car={relatedCar} />
                ))}
              </SimpleGrid>
            </Stack>
          </Container>
        </Box>
      )}
    </Box>
  );
}
