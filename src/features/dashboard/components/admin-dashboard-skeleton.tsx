import { Group, Paper, SimpleGrid, Skeleton, Stack } from "@mantine/core";
import classes from "./admin-dashboard.module.css";

export function AdminDashboardSkeleton() {
  return (
    <Stack
      gap="lg"
      className={classes.dashboard}
      aria-label="Đang tải tổng quan"
      role="status"
    >
      <Group justify="space-between" align="flex-end" gap="md" wrap="wrap">
        <Stack gap="sm">
          <Skeleton height={30} width={150} />
          <Skeleton height={16} width={320} />
        </Stack>
        <Skeleton height={38} width={142} radius="md" />
      </Group>
      <SimpleGrid cols={{ base: 1, xs: 2, xl: 4 }} spacing="md">
        {Array.from({ length: 4 }, (_, index) => (
          <Paper
            key={index}
            withBorder
            radius="lg"
            p="lg"
            className={classes.metric}
          >
            <Stack gap="md">
              <Skeleton height={15} width="58%" />
              <Skeleton height={34} width="36%" />
              <Skeleton height={13} width="72%" />
            </Stack>
          </Paper>
        ))}
      </SimpleGrid>
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
        <Paper withBorder radius="lg" p="lg" mih={320}>
          <Stack gap="lg">
            <Skeleton height={22} width={190} />
            <Skeleton height={220} radius="md" />
          </Stack>
        </Paper>
        <Paper withBorder radius="lg" p="lg" mih={320}>
          <Stack gap="lg">
            <Skeleton height={22} width={125} />
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} height={42} radius="sm" />
            ))}
          </Stack>
        </Paper>
      </SimpleGrid>
      <Paper withBorder radius="lg" p="lg">
        <Stack gap="md">
          <Skeleton height={22} width={170} />
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} height={54} radius="sm" />
          ))}
        </Stack>
      </Paper>
    </Stack>
  );
}
