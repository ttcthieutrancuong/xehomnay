import {
  Anchor,
  Badge,
  Box,
  Breadcrumbs,
  Container,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import type { ReactNode } from "react";

type PageIntroProps = Readonly<{
  currentPage: string;
  breadcrumbItems?: ReadonlyArray<{ label: string; href: string }>;
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}>;

export function PageIntro({
  currentPage,
  breadcrumbItems = [],
  eyebrow,
  title,
  description,
  children,
}: PageIntroProps) {
  return (
    <Box
      component="section"
      className="public-page-intro"
      py={{ base: 44, md: 68 }}
      style={{
        background:
          "radial-gradient(ellipse at 10% 0%, rgb(213 233 255 / 70%), transparent 38%), linear-gradient(180deg, #fafdff, #f2f7fd)",
      }}
    >
      <Container size="xl" px={{ base: "md", sm: "xl" }}>
        <Breadcrumbs mb={{ base: 18, md: 24 }} c="dimmed" separator="/">
          <Anchor href="/" size="sm" c="dimmed" underline="hover">
            Trang chủ
          </Anchor>
          {breadcrumbItems.map((item) => (
            <Anchor
              key={`${item.href}-${item.label}`}
              href={item.href}
              size="sm"
              c="dimmed"
              underline="hover"
            >
              {item.label}
            </Anchor>
          ))}
          <Text size="sm" c="blue.8" fw={600}>
            {currentPage}
          </Text>
        </Breadcrumbs>

        <Stack
          className="motion-enter"
          align="center"
          gap="sm"
          mb={children ? { base: 24, md: 36 } : 0}
        >
          <Badge color="blue" variant="light" radius="xl" tt="none">
            {eyebrow}
          </Badge>
          <Title
            order={1}
            ta="center"
            c="blue.9"
            lh={1.12}
            maw={900}
            style={{
              fontSize: "clamp(2rem, 4.3vw, 3.25rem)",
              letterSpacing: "-0.035em",
              textWrap: "balance",
            }}
          >
            {title}
          </Title>
          <Text c="dimmed" size="md" maw={680} ta="center" lh={1.75}>
            {description}
          </Text>
        </Stack>

        {children}
      </Container>
    </Box>
  );
}
