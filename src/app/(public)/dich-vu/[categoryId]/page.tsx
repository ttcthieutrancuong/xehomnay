import { PageIntro } from "@/components/common/page-intro";
import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { PublicCarCard } from "@/features/cars/components/public-car-card";
import { PublicCarCatalogFilters } from "@/features/cars/components/public-car-catalog-filters";
import {
  getPublicSeatOptionsByCategory,
  searchPublicCarsByCategory,
  type PublicCarCatalogFilters as CarCatalogFilters,
} from "@/features/cars/server/get-public-cars";
import { getPublicCategories } from "@/features/categories/server/get-public-categories";
import { getCategoryHref } from "@/features/categories/utils/category-links";
import { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import { SITE_URL } from "@/lib/constants";
import { createPageMetadata, serializeJsonLd } from "@/lib/seo";
import {
  Alert,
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
import { IconCar, IconPhone, IconSearch } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

type PageProps = Readonly<{
  params: Promise<{ categoryId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

const pageSize = 9;
const carCountFormatter = new Intl.NumberFormat("vi-VN");

const catalogQuerySchema = z.object({
  search: z.string().trim().max(120).catch(""),
  seatCount: z
    .preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().int().min(1).max(100).optional(),
    )
    .catch(undefined),
  minPrice: z
    .preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().int().min(0).max(1_000_000_000).optional(),
    )
    .catch(undefined),
  maxPrice: z
    .preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().int().min(0).max(1_000_000_000).optional(),
    )
    .catch(undefined),
  sort: z
    .enum(["recommended", "price-asc", "price-desc", "seats-asc"])
    .catch("recommended"),
  page: z
    .preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().int().min(1).max(1_000_000).default(1),
    )
    .catch(1),
});

function getFirstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function getCategoryFromParams(params: PageProps["params"]) {
  const { categoryId } = await params;
  const id = Number(categoryId);
  if (!Number.isSafeInteger(id) || id < 1) return null;

  const categories = await getPublicCategories();
  return categories.find((category) => category.id === id) ?? null;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const category = await getCategoryFromParams(params);
  if (!category) return { title: "Dịch vụ thuê xe" };

  return createPageMetadata({
    title: category.name,
    description:
      category.description ??
      `Tìm hiểu các mẫu xe phù hợp với dịch vụ ${category.name.toLocaleLowerCase("vi-VN")} tại Today Travel.`,
    pathname: `/dich-vu/${category.id}`,
  });
}

function createPageHref(
  categoryId: number,
  filters: CarCatalogFilters,
  page: number,
) {
  const searchParams = new URLSearchParams();
  if (filters.search) searchParams.set("search", filters.search);
  if (filters.seatCount)
    searchParams.set("seatCount", String(filters.seatCount));
  if (filters.minPrice !== null)
    searchParams.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== null)
    searchParams.set("maxPrice", String(filters.maxPrice));
  if (filters.sort !== "recommended") searchParams.set("sort", filters.sort);
  if (page > 1) searchParams.set("page", String(page));

  const query = searchParams.toString();
  return `/dich-vu/${categoryId}${query ? `?${query}` : ""}#danh-sach-xe`;
}

export default async function ServiceCarsPage({
  params,
  searchParams: searchParamsPromise,
}: PageProps) {
  const [category, searchParams, categories, settings] = await Promise.all([
    getCategoryFromParams(params),
    searchParamsPromise,
    getPublicCategories(),
    getSiteSettings(),
  ]);
  if (!category) notFound();

  const parsedQuery = catalogQuerySchema.safeParse(
    Object.fromEntries(
      Object.entries(searchParams).map(([key, value]) => [
        key,
        getFirstParam(value),
      ]),
    ),
  );
  const query = parsedQuery.success
    ? parsedQuery.data
    : catalogQuerySchema.parse({});
  const filters: CarCatalogFilters = {
    search: query.search,
    seatCount: query.seatCount ?? null,
    minPrice: query.minPrice ?? null,
    maxPrice: query.maxPrice ?? null,
    sort: query.sort,
  };
  const hasPriceRangeError =
    filters.minPrice !== null &&
    filters.maxPrice !== null &&
    filters.minPrice > filters.maxPrice;
  const queryFilters = hasPriceRangeError
    ? { ...filters, minPrice: null, maxPrice: null }
    : filters;
  const [catalogResult, seatOptions] = await Promise.all([
    searchPublicCarsByCategory(category.id, queryFilters, query.page, pageSize),
    getPublicSeatOptionsByCategory(category.id),
  ]);
  const rowCount = catalogResult.rowCount;
  const totalPages = Math.max(1, Math.ceil(rowCount / pageSize));
  const effectivePage = Math.min(query.page, totalPages);
  const { cars } =
    effectivePage === query.page
      ? catalogResult
      : await searchPublicCarsByCategory(
          category.id,
          queryFilters,
          effectivePage,
          pageSize,
        );
  const otherCategories = categories.filter((item) => item.id !== category.id);
  const description =
    category.description?.trim() ||
    `Tìm xe phù hợp cho dịch vụ ${category.name.toLocaleLowerCase("vi-VN")} theo lịch trình, số chỗ và ngân sách của bạn.`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Thuê ${category.name.toLocaleLowerCase("vi-VN")}`,
    serviceType: category.name,
    description,
    url: `${SITE_URL}/dich-vu/${category.id}`,
    provider: {
      "@type": "Organization",
      name: "Today Travel",
      url: SITE_URL,
    },
  };

  return (
    <Box component="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PageIntro
        currentPage={category.name}
        eyebrow="Chọn xe theo nhu cầu"
        title={category.name}
        description={description}
      >
        <Group justify="center" gap="sm" wrap="wrap">
          <Button
            component="a"
            href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
            leftSection={<IconPhone size={16} />}
          >
            Gọi {settings.phonePrimary}
          </Button>
          <Button
            component="a"
            href={settings.zaloUrl}
            target="_blank"
            rel="noreferrer"
            variant="light"
          >
            Nhắn Zalo
          </Button>
        </Group>
      </PageIntro>

      <Box component="section" py={{ base: 48, md: 72 }}>
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Stack gap="xl">
            <Stack gap="md" id="danh-sach-xe" style={{ scrollMarginTop: 112 }}>
              <PublicSectionHeading
                eyebrow="Danh sách xe"
                title="Tìm xe phù hợp"
                description="Lọc theo tên xe, số chỗ và mức giá mỗi ngày."
              />

              <PublicCarCatalogFilters
                categoryId={category.id}
                filters={filters}
                seatOptions={seatOptions}
              />

              {hasPriceRangeError && (
                <Alert color="orange" title="Kiểm tra khoảng giá">
                  Mức giá bắt đầu cần thấp hơn hoặc bằng mức giá tối đa. Các bộ
                  lọc khác vẫn được áp dụng.
                </Alert>
              )}

              <Group
                justify="space-between"
                align="center"
                gap="sm"
                wrap="wrap"
              >
                <Text size="sm" c="dimmed" aria-live="polite">
                  <Text span fw={700} c="blue.9">
                    {carCountFormatter.format(rowCount)} xe
                  </Text>{" "}
                  được tìm thấy
                </Text>
              </Group>

              {cars.length > 0 ? (
                <SimpleGrid
                  className="reveal-grid"
                  cols={{ base: 1, sm: 2, lg: 3 }}
                  spacing="lg"
                >
                  {cars.map((car) => (
                    <PublicCarCard key={car.id} car={car} />
                  ))}
                </SimpleGrid>
              ) : (
                <Card withBorder radius="lg" p={{ base: "lg", md: "xl" }}>
                  <Stack align="center" ta="center" gap="md" py="md">
                    <IconSearch
                      size={36}
                      stroke={1.6}
                      color="var(--mantine-color-blue-6)"
                    />
                    <Stack gap={4}>
                      <Title order={3} size="h4" c="blue.9">
                        Không tìm thấy xe phù hợp
                      </Title>
                      <Text size="sm" c="dimmed" maw={520}>
                        Thử đổi từ khóa hoặc nới khoảng giá. Bạn cũng có thể
                        liên hệ để được gợi ý xe theo lịch trình.
                      </Text>
                    </Stack>
                    <Group gap="sm" justify="center" wrap="wrap">
                      <Link
                        href={`/dich-vu/${category.id}#danh-sach-xe`}
                        style={{ textDecoration: "none" }}
                      >
                        <Button variant="default">Xóa bộ lọc</Button>
                      </Link>
                      <Button
                        component="a"
                        href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
                        leftSection={<IconPhone size={16} />}
                      >
                        Gọi để được gợi ý
                      </Button>
                    </Group>
                  </Stack>
                </Card>
              )}

              {rowCount > 0 && (
                <Group
                  justify="space-between"
                  align="center"
                  gap="md"
                  wrap="wrap"
                  pt="sm"
                >
                  <Text size="sm" c="dimmed">
                    Trang {effectivePage} / {totalPages} · Tổng{" "}
                    {carCountFormatter.format(rowCount)} xe
                  </Text>
                  {totalPages > 1 && (
                    <Group gap="xs">
                      {effectivePage > 1 ? (
                        <Link
                          href={createPageHref(
                            category.id,
                            filters,
                            effectivePage - 1,
                          )}
                          style={{ textDecoration: "none" }}
                        >
                          <Button variant="default">Trước</Button>
                        </Link>
                      ) : (
                        <Button variant="default" disabled>
                          Trước
                        </Button>
                      )}
                      {effectivePage < totalPages ? (
                        <Link
                          href={createPageHref(
                            category.id,
                            filters,
                            effectivePage + 1,
                          )}
                          style={{ textDecoration: "none" }}
                        >
                          <Button variant="default">Tiếp</Button>
                        </Link>
                      ) : (
                        <Button variant="default" disabled>
                          Tiếp
                        </Button>
                      )}
                    </Group>
                  )}
                </Group>
              )}
            </Stack>

            {otherCategories.length > 0 && (
              <Stack gap="md" pt={{ base: "sm", md: "md" }}>
                <PublicSectionHeading
                  eyebrow="Khám phá thêm"
                  title="Dịch vụ cho nhu cầu khác"
                  description="Chọn dịch vụ khác để xem những mẫu xe phù hợp."
                />
                <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
                  {otherCategories.map((otherCategory) => (
                    <Link
                      href={getCategoryHref(otherCategory)}
                      key={otherCategory.id}
                      style={{ color: "inherit", textDecoration: "none" }}
                    >
                      <Card
                        component="article"
                        withBorder
                        radius="lg"
                        p="lg"
                        h="100%"
                        className="interactive-card"
                      >
                        <Stack gap="xs">
                          <Group
                            justify="space-between"
                            align="center"
                            gap="sm"
                          >
                            <Title order={3} size="h4" c="blue.9">
                              {otherCategory.name}
                            </Title>
                            <IconCar
                              size={19}
                              color="var(--mantine-color-blue-6)"
                            />
                          </Group>
                          {otherCategory.description && (
                            <Text size="sm" c="dimmed" lineClamp={2} lh={1.6}>
                              {otherCategory.description}
                            </Text>
                          )}
                          <Text size="sm" fw={700} c="blue.7" pt="xs">
                            Xem xe dịch vụ này →
                          </Text>
                        </Stack>
                      </Card>
                    </Link>
                  ))}
                </SimpleGrid>
              </Stack>
            )}

            <Card
              withBorder
              radius="lg"
              p={{ base: "md", sm: "lg" }}
              bg="blue.0"
            >
              <Group
                justify="space-between"
                align="center"
                gap="md"
                wrap="wrap"
              >
                <Stack gap={4} maw={700}>
                  <Text fw={700} c="blue.9">
                    Chưa chắc xe nào hợp với chuyến đi?
                  </Text>
                  <Text size="sm" c="dimmed">
                    Chia sẻ số người, hành lý và lịch trình để được tư vấn cụ
                    thể.
                  </Text>
                </Stack>
                <Button
                  component="a"
                  href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
                  variant="light"
                  leftSection={<IconPhone size={17} />}
                >
                  Gọi tư vấn
                </Button>
              </Group>
            </Card>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
