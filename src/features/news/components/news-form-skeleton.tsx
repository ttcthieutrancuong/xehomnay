import {
  Button,
  Grid,
  GridCol,
  Group,
  Paper,
  Skeleton,
  Stack,
} from "@mantine/core";

export function NewsFormSkeleton() {
  return (
    <Paper
      withBorder
      radius="lg"
      className="admin-entity-panel"
      role="status"
      aria-label="Đang tải biểu mẫu bài viết"
    >
      <Stack gap="xl">
        <Stack gap="xs">
          <Skeleton height={22} width={210} />
          <Skeleton height={14} width={340} />
        </Stack>
        <Grid gap="xl">
          <GridCol span={{ base: 12, xl: 8 }}>
            <Stack gap="lg">
              {Array.from({ length: 4 }, (_, index) => (
                <Stack gap="xs" key={`article-field-${index}`}>
                  <Skeleton height={14} width={120 + (index % 2) * 25} />
                  <Skeleton height={42} radius="sm" />
                </Stack>
              ))}
              <Stack gap="xs">
                <Skeleton height={14} width={130} />
                <Skeleton height={390} radius="md" />
              </Stack>
            </Stack>
          </GridCol>
          <GridCol span={{ base: 12, xl: 4 }}>
            <Stack gap="lg">
              <Paper withBorder radius="md" p="md">
                <Stack gap="sm">
                  <Skeleton height={18} width={90} />
                  <Skeleton height={190} radius="md" />
                  <Skeleton height={38} radius="sm" />
                </Stack>
              </Paper>
              <Paper withBorder radius="md" p="md">
                <Stack gap="md">
                  <Skeleton height={18} width={90} />
                  <Skeleton height={42} radius="sm" />
                  <Skeleton height={40} width="85%" />
                </Stack>
              </Paper>
            </Stack>
          </GridCol>
        </Grid>
        <Group justify="flex-end">
          <Button variant="default" disabled>
            Hủy
          </Button>
          <Button disabled>Đang tải</Button>
        </Group>
      </Stack>
    </Paper>
  );
}
