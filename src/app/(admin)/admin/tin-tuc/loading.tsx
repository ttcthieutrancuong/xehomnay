import { Box, Group, Paper, SimpleGrid, Skeleton, Stack } from "@mantine/core";

export default function AdminNewsLoading() {
  return (
    <Stack gap="lg" aria-label="Đang tải tin tức" role="status">
      <Skeleton height={36} width={180} />
      <Paper withBorder radius="lg" style={{ overflow: "hidden" }}>
        <Skeleton height={74} radius={0} />
        <SimpleGrid cols={{ base: 2, sm: 5 }} spacing="md" p="md" bg="var(--mantine-color-gray-0)">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={`header-${index}`} height={14} width="55%" />
          ))}
        </SimpleGrid>
        <Stack gap={0}>
          {Array.from({ length: 6 }, (_, rowIndex) => (
            <Box
              key={`row-${rowIndex}`}
              px="md"
              py="lg"
              style={{ borderTop: "1px solid var(--mantine-color-gray-2)" }}
            >
              <SimpleGrid cols={{ base: 2, sm: 5 }} spacing="md">
                {Array.from({ length: 5 }, (_, columnIndex) => (
                  <Group key={`cell-${columnIndex}`} wrap="nowrap">
                    {columnIndex === 1 && (
                      <Skeleton height={38} width={52} radius="sm" />
                    )}
                    <Skeleton
                      height={15}
                      width={`${55 + ((rowIndex + columnIndex) % 3) * 10}%`}
                    />
                  </Group>
                ))}
              </SimpleGrid>
            </Box>
          ))}
        </Stack>
      </Paper>
    </Stack>
  );
}
