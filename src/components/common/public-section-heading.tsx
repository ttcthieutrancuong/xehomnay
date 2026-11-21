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
    <Stack gap="sm" maw={720} className="public-section-heading">
      {eyebrow && (
        <Badge
          color="blue"
          variant="light"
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
        style={{
          fontSize: "clamp(1.55rem, 3vw, 2.2rem)",
          letterSpacing: "-0.025em",
          textWrap: "balance",
        }}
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
