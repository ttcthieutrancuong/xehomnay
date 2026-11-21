import type { NewsArticleStatus } from "@/generated/prisma/client";

export type NewsArticle = Readonly<{
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  content: Record<string, unknown>;
  coverImageUrl: string | null;
  coverImagePublicId: string | null;
  coverImageAlt: string | null;
  status: NewsArticleStatus;
  isFeatured: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: { name: string | null; email: string } | null;
}>;

export type NewsArticleCardData = Omit<
  Pick<
    NewsArticle,
    | "title"
    | "slug"
    | "excerpt"
    | "category"
    | "coverImageUrl"
    | "coverImageAlt"
    | "publishedAt"
  >,
  "publishedAt"
> & { publishedAt: Date | string | null };

export type LegacyNewsArticle = Readonly<{
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  image: string;
  imageAlt: string;
  introduction: string;
  sections: ReadonlyArray<{
    heading: string;
    paragraphs: ReadonlyArray<string>;
    points?: ReadonlyArray<string>;
  }>;
  featured?: boolean;
}>;
