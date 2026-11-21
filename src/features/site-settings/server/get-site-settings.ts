import "server-only";

import { prisma } from "@/server/prisma";
import { cache } from "react";

export const defaultSiteSettings = {
  phonePrimary: "085.234.2525",
  phoneSecondary: "0912 112 878",
  zaloUrl: "https://zalo.me/0852342525",
  email: "thuexe@todaytravel.vn",
  addressPrimary: "Số 10, ngõ 253 Nguyễn Khang, phường Yên Hòa, TP. Hà Nội",
  addressBranch: "Thôn Thương Am, phường Hà Nam, tỉnh Ninh Bình",
  facebookUrl: "https://www.facebook.com/xehomnaycom/",
  youtubeUrl: "https://www.youtube.com/channel/UCT25FZJgBvYnjnHG8oEvr-w",
  xUrl: "https://x.com/xehomnay",
  linkedinUrl: "https://www.linkedin.com/in/xe-h%C3%B4m-nay-a6a485170",
  bannerUrl: "/images/banner/banner.png",
};

export function isSiteSettingsTableMissing(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2021"
  );
}

export const getSiteSettings = cache(async () => {
  let settings;
  try {
    settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  } catch (error) {
    if (isSiteSettingsTableMissing(error)) return defaultSiteSettings;
    throw error;
  }
  return {
    ...defaultSiteSettings,
    ...(settings
      ? {
          phonePrimary: settings.phonePrimary,
          phoneSecondary: settings.phoneSecondary ?? "",
          zaloUrl: settings.zaloUrl,
          email: settings.email,
          addressPrimary: settings.addressPrimary,
          addressBranch: settings.addressBranch ?? "",
          facebookUrl: settings.facebookUrl ?? "",
          youtubeUrl: settings.youtubeUrl ?? "",
          xUrl: settings.xUrl ?? "",
          linkedinUrl: settings.linkedinUrl ?? "",
          bannerUrl: settings.bannerUrl ?? "",
        }
      : {}),
  };
});
