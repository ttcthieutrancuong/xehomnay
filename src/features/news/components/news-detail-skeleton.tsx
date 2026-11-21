import { Group, Paper, SimpleGrid, Skeleton, Stack } from "@mantine/core";

export function NewsDetailSkeleton() {
  return (
    <Stack gap="lg" role="status" aria-label="Đang tải chi tiết bài viết">
      <Skeleton height={18} width={240} />
      <Group justify="space-between" align="center">
        <Skeleton height={34} width={140} />
        <Group>
          <Skeleton height={38} width={130} radius="sm" />
          <Skeleton height={38} width={90} radius="sm" />
        </Group>
      </Group>
      <Paper withBorder radius="lg" className="admin-entity-panel">
        <Stack gap="xl">
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
            {Array.from({ length: 8 }, (_, index) => (
              <Stack gap={8} key={`news-detail-${index}`}>
                <Skeleton height={13} width={100 + (index % 2) * 25} />
                <Skeleton height={18} width={index % 2 ? "62%" : "78%"} />
              </Stack>
            ))}
          </SimpleGrid>
          <Stack gap="xs">
            <Skeleton height={13} width={100} />
            <Skeleton height={18} width="90%" />
            <Skeleton height={18} width="65%" />
          </Stack>
          <Skeleton height={280} radius="md" />
          <Stack gap="md">
            <Skeleton height={15} width={150} />
            <Skeleton height={220} radius="md" />
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}
