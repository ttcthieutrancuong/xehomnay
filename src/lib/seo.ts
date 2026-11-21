import { APP_NAME } from "@/lib/constants";
import type { Metadata } from "next";

type PageMetadataOptions = Readonly<{
  title: string;
  description: string;
  pathname: string;
  type?: "website" | "article";
  image?: Readonly<{ url: string; alt: string }>;
}>;

export function createPageMetadata({
  title,
  description,
  pathname,
  type = "website",
  image = {
    url: "/opengraph-image",
    alt: "xehomnay.com · Dịch vụ thuê xe",
  },
}: PageMetadataOptions): Metadata {
  const socialTitle = `${title} | ${APP_NAME}`;
  const normalizedDescription = normalizeMetaDescription(description);

  return {
    title,
    description: normalizedDescription,
    alternates: { canonical: pathname },
    openGraph: {
      type,
      siteName: APP_NAME,
      locale: "vi_VN",
      title: socialTitle,
      description: normalizedDescription,
      url: pathname,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: normalizedDescription,
      images: [image.url],
    },
  };
}

function normalizeMetaDescription(description: string) {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length <= 160) return normalized;

  const shortened = normalized.slice(0, 157);
  const wordBoundary = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, wordBoundary > 120 ? wordBoundary : 157).trimEnd()}…`;
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
