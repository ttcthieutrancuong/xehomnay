import { Brand } from "@/components/layout/brand";
import type { PublicCategory } from "@/features/categories/server/get-public-categories";
import { getCategoryHref } from "@/features/categories/utils/category-links";
import type { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import {
  ActionIcon,
  Anchor,
  Box,
  Container,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconArrowUpRight,
  IconBrandFacebook,
  IconBrandLinkedin,
  IconBrandX,
  IconBrandYoutube,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWorld,
} from "@tabler/icons-react";
import Link from "next/link";

const helpLinks = [
  { label: "Giới thiệu xehomnay.com", href: "/gioi-thieu" },
  { label: "Xem các dịch vụ", href: "/#dich-vu" },
  { label: "Tin tức & cẩm nang", href: "/tin-tuc" },
  { label: "Liên hệ tư vấn", href: "/lien-he" },
  {
    label: "Tuyển dụng",
    href: "mailto:thuexe@todaytravel.vn?subject=Ứng%20tuyển%20Today%20Travel",
  },
];

function FooterLinkGroup({
  title,
  links,
}: Readonly<{
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}>) {
  return (
    <Stack gap="xs">
      <Text component="h2" fw={700} size="sm" c="white" mb={4}>
        {title}
      </Text>
      {links.map(({ label, href }) =>
        href.startsWith("/") ? (
          <Link
            href={href}
            key={label}
            style={{
              color: "var(--mantine-color-gray-3)",
              textDecoration: "none",
            }}
          >
            <Text size="sm">{label}</Text>
          </Link>
        ) : (
          <Anchor
            href={href}
            key={label}
            c="gray.3"
            size="sm"
            underline="hover"
          >
            {label}
          </Anchor>
        ),
      )}
    </Stack>
  );
}

export function SiteFooter({
  categories,
  settings,
}: Readonly<{
  categories: PublicCategory[];
  settings: Awaited<ReturnType<typeof getSiteSettings>>;
}>) {
  const serviceLinks = categories.map((category) => ({
    label: `Cho thuê ${category.name.toLocaleLowerCase("vi-VN")}`,
    href: getCategoryHref(category),
  }));

  return (
    <Box
      component="footer"
      c="white"
      pt={{ base: 48, md: 72 }}
      style={{
        background:
          "radial-gradient(ellipse at 90% 0%, rgba(50,143,239,.18), transparent 32%), linear-gradient(145deg, #082b55, #0b3b75 65%, #082b55)",
      }}
    >
      <Container size="xl" px={{ base: "md", sm: "xl" }}>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing={{ base: 32, md: 64 }}>
          <Stack gap="xl">
            <Brand light />
            <Stack gap="sm">
              <Text size="xs" fw={700} c="blue.2" tt="uppercase" lts={1}>
                Đơn vị vận hành
              </Text>
              <Title order={2} size="h3" c="white" maw={520} lh={1.35}>
                Công ty TNHH Đầu tư Thương mại và Du lịch Today
              </Title>
            </Stack>
            <Stack gap="md" maw={580}>
              <CompanyInfo icon={<IconMapPin size={17} />} label="Trụ sở">
                {settings.addressPrimary}
              </CompanyInfo>
              {settings.addressBranch && (
                <CompanyInfo
                  icon={<IconMapPin size={17} />}
                  label="Văn phòng Ninh Bình"
                >
                  {settings.addressBranch}
                </CompanyInfo>
              )}
              <Text size="sm" c="blue.1" mt={4}>
                Mã số doanh nghiệp:{" "}
                <Text span fw={700} c="white">
                  0108648082
                </Text>
              </Text>
            </Stack>
          </Stack>

          <Paper
            radius="xl"
            p={{ base: "lg", md: 28 }}
            withBorder
            style={{
              alignSelf: "center",
              borderColor: "rgba(255,255,255,.16)",
              background: "rgba(255,255,255,.075)",
              boxShadow: "0 18px 45px rgba(0,0,0,.08)",
            }}
          >
            <Stack gap="lg">
              <Box>
                <Text fw={700} size="lg" c="white">
                  Tư vấn & liên hệ
                </Text>
                <Text size="sm" c="blue.1" mt={4}>
                  Chúng tôi sẵn sàng trao đổi về lịch trình thuê xe.
                </Text>
              </Box>
              <Stack gap="lg">
                <ContactRow
                  icon={<IconPhone size={18} />}
                  label="Hotline tư vấn"
                >
                  <Group gap={6} wrap="wrap">
                    <Anchor
                      href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
                      c="white"
                      fw={700}
                    >
                      {settings.phonePrimary}
                    </Anchor>
                    {settings.phoneSecondary && (
                      <>
                        <Text c="blue.2">·</Text>
                        <Anchor
                          href={`tel:${settings.phoneSecondary.replace(/[^+\d]/g, "")}`}
                          c="white"
                          fw={700}
                        >
                          {settings.phoneSecondary}
                        </Anchor>
                      </>
                    )}
                  </Group>
                </ContactRow>
                <ContactRow icon={<IconWorld size={18} />} label="Zalo">
                  <Anchor
                    href={settings.zaloUrl}
                    target="_blank"
                    rel="noreferrer"
                    c="white"
                    fw={700}
                  >
                    Nhắn tin tư vấn
                  </Anchor>
                </ContactRow>
                <ContactRow icon={<IconMail size={18} />} label="Email">
                  <Anchor href={`mailto:${settings.email}`} c="white" fw={600}>
                    {settings.email}
                  </Anchor>
                </ContactRow>
                <ContactRow icon={<IconWorld size={18} />} label="Website">
                  <Anchor href="https://xehomnay.com" c="white" fw={600}>
                    xehomnay.com <IconArrowUpRight size={14} />
                  </Anchor>
                </ContactRow>
              </Stack>
            </Stack>
          </Paper>
        </SimpleGrid>

        <Divider my={{ base: 32, md: 48 }} color="blue.7" />

        <SimpleGrid
          cols={{ base: 1, xs: 2, md: 4 }}
          spacing={{ base: 28, md: 40 }}
        >
          <FooterLinkGroup title="Dịch vụ thuê xe" links={serviceLinks} />
          <FooterLinkGroup
            title="Trợ giúp nhanh"
            links={helpLinks.map((link) =>
              link.label === "Tuyển dụng"
                ? {
                    ...link,
                    href: `mailto:${settings.email}?subject=Ứng%20tuyển%20Today%20Travel`,
                  }
                : link,
            )}
          />
          <Stack gap="xs">
            <Text component="h2" fw={700} size="sm" c="white" mb={4}>
              Chính sách & quy định
            </Text>
            <Text size="sm" c="gray.3">
              Chính sách và quy định chung
            </Text>
            <Text size="sm" c="gray.3">
              Chính sách bảo mật thông tin
            </Text>
          </Stack>
          <Stack gap="sm">
            <Text component="h2" fw={700} size="sm" c="white">
              Chia sẻ cùng xehomnay.com
            </Text>
            <Text size="sm" c="blue.1">
              Kết nối và chia sẻ dịch vụ với bạn bè.
            </Text>
            <Group gap="sm">
              {settings.facebookUrl && (
                <ActionIcon
                  component="a"
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Xem trang xehomnay.com trên Facebook"
                  title="Facebook xehomnay.com"
                  size={42}
                  radius="xl"
                  variant="light"
                  color="blue"
                >
                  <IconBrandFacebook size={20} />
                </ActionIcon>
              )}
              {settings.linkedinUrl && (
                <ActionIcon
                  component="a"
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Xem xehomnay.com trên LinkedIn"
                  title="LinkedIn"
                  size={42}
                  radius="xl"
                  variant="light"
                  color="blue"
                >
                  <IconBrandLinkedin size={20} />
                </ActionIcon>
              )}
              {settings.youtubeUrl && (
                <ActionIcon
                  component="a"
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Xem kênh xehomnay.com trên YouTube"
                  title="YouTube xehomnay.com"
                  size={42}
                  radius="xl"
                  variant="light"
                  color="red"
                >
                  <IconBrandYoutube size={20} />
                </ActionIcon>
              )}
              {settings.xUrl && (
                <ActionIcon
                  component="a"
                  href={settings.xUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Xem xehomnay.com trên X"
                  title="X xehomnay.com"
                  size={42}
                  radius="xl"
                  variant="light"
                  color="dark"
                >
                  <IconBrandX size={18} />
                </ActionIcon>
              )}
            </Group>
          </Stack>
        </SimpleGrid>

        <Group
          justify="space-between"
          gap="xs"
          py="lg"
          mt={{ base: 32, md: 48 }}
          style={{ borderTop: "1px solid var(--mantine-color-blue-7)" }}
        >
          <Text size="xs" c="blue.1">
            © {new Date().getFullYear()} xehomnay.com · Công ty TNHH Đầu tư
            Thương mại và Du lịch Today
          </Text>
          <Text size="xs" c="blue.1">
            Đồng hành cùng bạn trên mọi cung đường.
          </Text>
        </Group>
      </Container>
    </Box>
  );
}

function CompanyInfo({
  icon,
  label,
  children,
}: Readonly<{
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}>) {
  return (
    <Group align="flex-start" gap="sm" wrap="nowrap">
      <ThemeIcon size={30} variant="light" color="blue" radius="xl">
        {icon}
      </ThemeIcon>
      <Text size="sm" c="blue.0" lh={1.65}>
        <Text span fw={700} c="white">
          {label}:
        </Text>
        {children}
      </Text>
    </Group>
  );
}

function ContactRow({
  icon,
  label,
  children,
}: Readonly<{
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}>) {
  return (
    <Group align="flex-start" gap="sm" wrap="nowrap">
      <ThemeIcon variant="light" color="blue" radius="md" mt={1}>
        {icon}
      </ThemeIcon>
      <Stack gap={4}>
        <Text size="xs" fw={700} c="blue.2" tt="uppercase" lts={0.8}>
          {label}
        </Text>
        {children}
      </Stack>
    </Group>
  );
}
