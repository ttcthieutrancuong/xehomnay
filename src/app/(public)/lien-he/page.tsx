import { PageIntro } from "@/components/common/page-intro";
import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import { createPageMetadata } from "@/lib/seo";
import {
  Anchor,
  Box,
  Card,
  Container,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import {
  IconArrowUpRight,
  IconMail,
  IconMapPin,
  IconPhone,
} from "@tabler/icons-react";
import type { Metadata } from "next";

export const metadata: Metadata = createPageMetadata({
  title: "Liên hệ Today Travel",
  description:
    "Gọi, gửi email hoặc chia sẻ lịch trình để được tư vấn dịch vụ thuê xe.",
  pathname: "/lien-he",
});

function createContactMethods(
  settings: Awaited<ReturnType<typeof getSiteSettings>>,
) {
  return [
    {
      label: "Hotline tư vấn",
      value: [settings.phonePrimary, settings.phoneSecondary]
        .filter(Boolean)
        .join(" · "),
      description: "Trao đổi nhanh về xe và lịch trình.",
      href: `tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`,
      action: "Gọi hotline",
      icon: IconPhone,
    },
    {
      label: "Zalo",
      value: "Nhắn tin để được tư vấn",
      description: "Gửi nhanh lịch trình và nhu cầu thuê xe.",
      href: settings.zaloUrl,
      action: "Mở Zalo",
      icon: IconPhone,
    },
    {
      label: "Email",
      value: settings.email,
      description: "Gửi lịch trình hoặc câu hỏi cho chúng tôi.",
      href: `mailto:${settings.email}`,
      action: "Soạn email",
      icon: IconMail,
    },
  ];
}

function ContactMethodCard({
  label,
  value,
  description,
  href,
  action,
  icon: Icon,
}: ReturnType<typeof createContactMethods>[number]) {
  return (
    <Card
      className="interactive-card"
      withBorder
      radius="lg"
      padding="lg"
      h="100%"
    >
      <Stack gap="md" h="100%">
        <ThemeIcon size={46} radius="md" variant="light">
          <Icon size={22} stroke={1.8} />
        </ThemeIcon>
        <Box>
          <Text size="sm" fw={700} c="blue.9">
            {label}
          </Text>
          <Text fw={700} c="blue.8" mt={6} style={{ overflowWrap: "anywhere" }}>
            {value}
          </Text>
          <Text size="sm" c="dimmed" mt="xs" lh={1.65}>
            {description}
          </Text>
        </Box>
        <Anchor href={href} mt="auto" fw={700} size="sm" underline="hover">
          <Group component="span" gap={6} wrap="nowrap">
            {action}
            <IconArrowUpRight size={15} />
          </Group>
        </Anchor>
      </Stack>
    </Card>
  );
}

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const contactMethods = createContactMethods(settings);
  const offices = [
    { label: "Trụ sở chính", address: settings.addressPrimary },
    ...(settings.addressBranch
      ? [{ label: "Văn phòng", address: settings.addressBranch }]
      : []),
  ];
  return (
    <Box component="main">
      <PageIntro
        currentPage="Liên hệ"
        eyebrow="Today Travel luôn sẵn sàng hỗ trợ"
        title={
          <>
            Cùng chọn xe theo
            <br />
            <Box
              component="span"
              c="blue.6"
              style={{ fontSize: "inherit", fontWeight: "inherit" }}
            >
              chuyến đi của bạn.
            </Box>
          </>
        }
        description="Gọi trực tiếp hoặc gửi thông tin chuyến đi để được tư vấn loại xe và hình thức thuê phù hợp."
      />

      <Box component="section" py={{ base: 48, md: 72 }}>
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Stack gap="xl">
            <PublicSectionHeading
              eyebrow="Kênh liên hệ"
              title="Chọn cách liên hệ thuận tiện với bạn."
              description="Gọi hotline để trao đổi nhanh hoặc gửi email nếu bạn muốn mô tả lịch trình chi tiết."
            />
            <SimpleGrid
              className="reveal-grid"
              cols={{ base: 1, sm: 2 }}
              spacing="md"
            >
              {contactMethods.map((method) => (
                <ContactMethodCard key={method.label} {...method} />
              ))}
            </SimpleGrid>
          </Stack>
        </Container>
      </Box>

      <Box component="section" py={{ base: 48, md: 72 }} bg="gray.0">
        <Container size="xl" px={{ base: "md", sm: "xl" }}>
          <Stack gap="xl">
            <PublicSectionHeading
              eyebrow="Văn phòng"
              title="Trụ sở và văn phòng"
              description="Công ty TNHH Đầu tư Thương mại và Du lịch Today · Mã số doanh nghiệp 0108648082."
            />
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              {offices.map((office) => {
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}`;

                return (
                  <Card
                    key={office.label}
                    className="interactive-card"
                    withBorder
                    radius="lg"
                    padding="lg"
                    h="100%"
                  >
                    <Group align="flex-start" gap="md" wrap="nowrap">
                      <ThemeIcon size={44} radius="md" variant="light">
                        <IconMapPin size={21} stroke={1.8} />
                      </ThemeIcon>
                      <Stack gap={6}>
                        <Text fw={700} c="blue.9">
                          {office.label}
                        </Text>
                        <Text size="sm" c="dimmed" lh={1.65}>
                          {office.address}
                        </Text>
                        <Anchor
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          size="sm"
                          fw={700}
                          underline="hover"
                        >
                          Xem trên bản đồ <IconArrowUpRight size={14} />
                        </Anchor>
                      </Stack>
                    </Group>
                  </Card>
                );
              })}
            </SimpleGrid>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
