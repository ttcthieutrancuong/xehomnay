"use client";

import type { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import { ActionIcon, Affix, Stack, Text, Tooltip } from "@mantine/core";
import { IconChevronUp, IconPhone } from "@tabler/icons-react";
import { useEffect, useState } from "react";

type SiteSettings = Awaited<ReturnType<typeof getSiteSettings>>;

export function FloatingContactActions({
  settings,
}: Readonly<{ settings: SiteSettings }>) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 360);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <Affix position={{ bottom: 24, right: 24 }} zIndex={30}>
      <Stack
        gap="sm"
        role="group"
        aria-label="Liên hệ nhanh"
        className="floating-contact-actions__stack"
      >
        <Tooltip label="Nhắn tin qua Zalo" position="left">
          <ActionIcon
            className="floating-action floating-action--zalo"
            component="a"
            href={settings.zaloUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Nhắn tin qua Zalo"
            size={54}
            radius="xl"
            variant="filled"
            color="blue"
          >
            <Text size="xs" fw={800} c="white">
              Zalo
            </Text>
          </ActionIcon>
        </Tooltip>
        <Tooltip label={`Gọi hotline ${settings.phonePrimary}`} position="left">
          <ActionIcon
            className="floating-action floating-action--phone"
            component="a"
            href={`tel:${settings.phonePrimary.replace(/[^+\d]/g, "")}`}
            aria-label={`Gọi hotline ${settings.phonePrimary}`}
            size={54}
            radius="xl"
            variant="filled"
            color="blue.7"
          >
            <IconPhone size={22} stroke={2} />
          </ActionIcon>
        </Tooltip>
        {showBackToTop && (
          <Tooltip label="Lên đầu trang" position="left">
            <ActionIcon
              className="floating-action floating-action--back-to-top motion-enter"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Cuộn lên đầu trang"
              size={54}
              radius="xl"
              variant="default"
              color="blue"
            >
              <IconChevronUp size={21} stroke={2} />
            </ActionIcon>
          </Tooltip>
        )}
      </Stack>
    </Affix>
  );
}
