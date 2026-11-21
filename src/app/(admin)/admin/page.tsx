import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminDashboardActivityChart } from "@/features/dashboard/components/admin-dashboard-activity-chart";
import { AdminDashboardRetryButton } from "@/features/dashboard/components/admin-dashboard-retry-button";
import { AdminDashboardSkeleton } from "@/features/dashboard/components/admin-dashboard-skeleton";
import classes from "@/features/dashboard/components/admin-dashboard.module.css";
import { getAdminDashboardData } from "@/features/dashboard/server/get-admin-dashboard-data";
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCar,
  IconCategory,
  IconClock,
  IconExternalLink,
  IconInfoCircle,
  IconNews,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Tổng quan" };

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

const recentDateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Ho_Chi_Minh",
});

const numberFormatter = new Intl.NumberFormat("vi-VN");

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminDashboardSkeleton />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  let dashboardData: Awaited<ReturnType<typeof getAdminDashboardData>>;
  try {
    dashboardData = await getAdminDashboardData();
  } catch (error) {
    console.error("Không tải được dữ liệu tổng quan quản trị:", error);
    return (
      <Alert
        color="red"
        variant="light"
        icon={<IconAlertCircle size={18} />}
        maw={640}
      >
        <Stack gap="sm">
          <Title order={2} size="h4">
            Không tải được tổng quan
          </Title>
          <Text size="sm">
            Đã xảy ra lỗi khi tải dữ liệu quản trị. Hãy thử lại sau.
          </Text>
          <Group>
            <AdminDashboardRetryButton />
          </Group>
        </Stack>
      </Alert>
    );
  }

  const { metrics, activity, recentItems, generatedAt } = dashboardData;

  const metricCards = [
    {
      label: "Xe đang hiển thị",
      value: metrics.activeCars,
      detail: `${numberFormatter.format(metrics.totalCars)} xe chưa xoá`,
      href: "/admin/xe",
      icon: IconCar,
      color: "blue",
    },
    {
      label: "Dịch vụ đang hiển thị",
      value: metrics.activeCategories,
      detail: `${numberFormatter.format(metrics.totalCategories)} dịch vụ chưa xoá`,
      href: "/admin/danh-muc",
      icon: IconCategory,
      color: "teal",
    },
    {
      label: "Bài viết đã xuất bản",
      value: metrics.publishedArticles,
      detail: `${numberFormatter.format(metrics.totalArticles)} bài viết chưa xoá`,
      href: "/admin/tin-tuc",
      icon: IconNews,
      color: "violet",
    },
  ] as const;

  const quickActions = [
    { label: "Thêm xe", href: "/admin/xe/tao-moi", icon: IconCar },
    {
      label: "Tạo dịch vụ",
      href: "/admin/danh-muc/tao-moi",
      icon: IconCategory,
    },
    {
      label: "Viết tin mới",
      href: "/admin/tin-tuc/tao-moi",
      icon: IconNews,
    },
  ];

  return (
    <Stack gap="lg" className={classes.dashboard}>
      <AdminPageHeader
        title="Tổng quan"
        description="Tình hình xe, dịch vụ và bài viết trên website."
        actions={
          <Group gap="xs">
            <Group gap={6} c="dimmed" visibleFrom="sm">
              <IconClock size={15} />
              <Text size="xs">
                Cập nhật {dateFormatter.format(generatedAt)}
              </Text>
            </Group>
            <Button
              component="a"
              href="/"
              target="_blank"
              rel="noreferrer"
              variant="default"
              rightSection={<IconExternalLink size={16} />}
            >
              Xem website
            </Button>
          </Group>
        }
      />

      <SimpleGrid cols={{ base: 1, xs: 2, xl: 3 }} spacing="md">
        {metricCards.map(
          ({ label, value, detail, href, icon: Icon, color }) => {
            const card = (
              <Paper withBorder radius="lg" p="lg" className={classes.metric}>
                <Group justify="space-between" align="flex-start" wrap="nowrap">
                  <Stack gap="xs" style={{ minWidth: 0 }}>
                    <Text size="sm" c="dimmed" fw={600}>
                      {label}
                    </Text>
                    <Text className={classes.metricValue}>
                      {numberFormatter.format(value)}
                    </Text>
                    <Text size="xs" c="dimmed" lineClamp={1}>
                      {detail}
                    </Text>
                  </Stack>
                  <ThemeIcon
                    variant="light"
                    color={color}
                    size={42}
                    radius="md"
                  >
                    <Icon size={20} stroke={1.8} />
                  </ThemeIcon>
                </Group>
              </Paper>
            );
            return href ? (
              <Link key={label} href={href} className={classes.recentLink}>
                {card}
              </Link>
            ) : (
              <Box key={label}>{card}</Box>
            );
          },
        )}
      </SimpleGrid>

      <Box className={classes.primaryGrid}>
        <Paper
          withBorder
          radius="lg"
          p={{ base: "md", sm: "lg" }}
          className={classes.panel}
        >
          <Stack gap="lg">
            <Group
              justify="space-between"
              align="flex-start"
              gap="md"
              wrap="wrap"
            >
              <Stack gap={4}>
                <Title order={2} size="h4" c="blue.9">
                  Nội dung được tạo
                </Title>
                <Text size="sm" c="dimmed">
                  Số xe, dịch vụ và bài viết được thêm trong 7 ngày gần nhất.
                </Text>
              </Stack>
              <Badge variant="light" color="blue" radius="xl">
                7 ngày gần nhất
              </Badge>
            </Group>
            <AdminDashboardActivityChart activity={activity} />
          </Stack>
        </Paper>

        <Paper withBorder radius="lg" p="lg" className={classes.panel}>
          <Stack gap="md">
            <Stack gap={4}>
              <Title order={2} size="h4" c="blue.9">
                Tạo nhanh
              </Title>
              <Text size="sm" c="dimmed">
                Thêm dữ liệu vào các khu vực quản trị.
              </Text>
            </Stack>
            <Stack gap="xs">
              {quickActions.map(({ label, href, icon: Icon }) => (
                <Button
                  key={href}
                  component="a"
                  href={href}
                  variant="default"
                  justify="space-between"
                  leftSection={<Icon size={17} />}
                  rightSection={<IconArrowRight size={16} />}
                >
                  {label}
                </Button>
              ))}
            </Stack>
            <Alert
              color="blue"
              variant="light"
              icon={<IconInfoCircle size={17} />}
            >
              Các chỉ số lấy từ dữ liệu đang lưu trong hệ thống.
            </Alert>
          </Stack>
        </Paper>
      </Box>

      <Paper withBorder radius="lg" p={{ base: "md", sm: "lg" }}>
        <Stack gap="md">
          <Group justify="space-between" align="center" gap="md" wrap="wrap">
            <Stack gap={4}>
              <Title order={2} size="h4" c="blue.9">
                Nội dung mới thêm
              </Title>
              <Text size="sm" c="dimmed">
                Xe, dịch vụ và bài viết gần đây nhất.
              </Text>
            </Stack>
            <Group gap="xs">
              <Button
                component="a"
                href="/admin/xe"
                variant="subtle"
                size="xs"
                rightSection={<IconArrowRight size={15} />}
              >
                Quản lý xe
              </Button>
            </Group>
          </Group>

          {recentItems.length ? (
            <Stack gap={0}>
              {recentItems.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.href}
                  className={classes.recentLink}
                >
                  <Group
                    justify="space-between"
                    gap="md"
                    wrap="nowrap"
                    className={classes.recentRow}
                    px={4}
                  >
                    <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                      <ThemeIcon
                        variant="light"
                        color={
                          item.type === "car"
                            ? "blue"
                            : item.type === "category"
                              ? "teal"
                              : "violet"
                        }
                        size={38}
                        radius="md"
                      >
                        {item.type === "car" ? (
                          <IconCar size={18} />
                        ) : item.type === "category" ? (
                          <IconCategory size={18} />
                        ) : (
                          <IconNews size={18} />
                        )}
                      </ThemeIcon>
                      <Stack gap={2} style={{ minWidth: 0 }}>
                        <Text
                          size="sm"
                          fw={650}
                          lineClamp={1}
                          className={classes.recentTitle}
                        >
                          {item.title}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {item.type === "car"
                            ? "Xe"
                            : item.type === "category"
                              ? "Dịch vụ"
                              : "Tin tức"}
                          {" · "}
                          {recentDateFormatter.format(item.createdAt)}
                        </Text>
                      </Stack>
                    </Group>
                    <Group gap="xs" wrap="nowrap">
                      <Badge
                        color={item.statusColor}
                        variant="light"
                        radius="xl"
                        visibleFrom="sm"
                      >
                        {item.status}
                      </Badge>
                      <Box component="span" c="dimmed" aria-hidden="true">
                        <IconArrowRight size={16} />
                      </Box>
                    </Group>
                  </Group>
                </Link>
              ))}
            </Stack>
          ) : (
            <Stack align="center" gap="xs" py="xl">
              <Text fw={600} c="blue.9">
                Chưa có nội dung
              </Text>
              <Text size="sm" c="dimmed" ta="center">
                Tạo xe, dịch vụ hoặc bài viết để bắt đầu quản lý website.
              </Text>
            </Stack>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
