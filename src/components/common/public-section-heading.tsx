import { Badge, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

type PublicSectionHeadingProps = Readonly<{
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  color?: "blue" | "white";
}>;

export function PublicSectionHeading({
  eyebrow,
  title,
  description,
  color = "blue",
}: PublicSectionHeadingProps) {
  const isOnDark = color === "white";

  return (
    <Stack gap="sm" maw={680}>
      {eyebrow && (
        <Badge
          color={isOnDark ? "blue" : "blue"}
          variant={isOnDark ? "light" : "light"}
          radius="xl"
          tt="none"
          w="fit-content"
        >
          {eyebrow}
        </Badge>
      )}
      <Title
        order={2}
        c={isOnDark ? "white" : "blue.9"}
        lh={1.2}
        style={{ fontSize: "clamp(1.6rem, 3.2vw, 2.25rem)" }}
      >
        {title}
      </Title>
      {description && (
        <Text c={isOnDark ? "blue.0" : "dimmed"} size="md" lh={1.7} maw={640}>
          {description}
        </Text>
      )}
    </Stack>
  );
}
