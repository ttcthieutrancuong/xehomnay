import { Box, Group, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

type AdminPageHeaderProps = Readonly<{
  title: string;
  description?: string;
  actions?: ReactNode;
}>;

export function AdminPageHeader({
  title,
  description,
  actions,
}: AdminPageHeaderProps) {
  return (
    <Box component="header" className="admin-page-header">
      <Group justify="space-between" align="center" gap="md" wrap="wrap">
        <Stack gap={4} style={{ minWidth: 0 }}>
          <Title
            order={1}
            size="h2"
            c="blue.9"
            className="admin-page-header__title"
          >
            {title}
          </Title>
          {description && (
            <Text size="sm" c="dimmed">
              {description}
            </Text>
          )}
        </Stack>
        {actions}
      </Group>
    </Box>
  );
}
