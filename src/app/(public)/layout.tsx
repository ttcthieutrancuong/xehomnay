import { FloatingContactActions } from "@/components/layout/floating-contact-actions";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getPublicCategories } from "@/features/categories/server/get-public-categories";
import { getSiteSettings } from "@/features/site-settings/server/get-site-settings";
import { Box } from "@mantine/core";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [categories, settings] = await Promise.all([
    getPublicCategories(),
    getSiteSettings(),
  ]);

  return (
    <Box component="div" bg="white" style={{ overflowX: "clip" }}>
      <SiteHeader categories={categories} settings={settings} />
      {children}
      <SiteFooter categories={categories} settings={settings} />
      <FloatingContactActions settings={settings} />
    </Box>
  );
}
