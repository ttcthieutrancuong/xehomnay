import { z } from "zod";

const editorDocumentSchema = z
  .record(z.string(), z.unknown())
  .superRefine((document, context) => {
    if (document.type !== "doc" || !Array.isArray(document.content)) {
      context.addIssue({
        code: "custom",
        message: "Nội dung bài viết không hợp lệ.",
      });
      return;
    }

    const serialized = JSON.stringify(document);
    if (serialized.length > 250_000) {
      context.addIssue({
        code: "custom",
        message: "Nội dung bài viết vượt quá dung lượng cho phép.",
      });
      return;
    }

    let nodeCount = 0;
    let textLength = 0;
    const visit = (node: unknown) => {
      if (!node || typeof node !== "object" || Array.isArray(node)) return;
      nodeCount += 1;
      if (nodeCount > 1_000) return;
      const record = node as Record<string, unknown>;
      if (typeof record.text === "string")
        textLength += record.text.trim().length;
      if (Array.isArray(record.content)) record.content.forEach(visit);
    };
    document.content.forEach(visit);

    if (nodeCount > 1_000) {
      context.addIssue({
        code: "custom",
        message: "Bài viết có quá nhiều thành phần.",
      });
    }
    if (textLength < 20) {
      context.addIssue({
        code: "custom",
        message: "Nội dung bài viết cần ít nhất 20 ký tự.",
      });
    }
  });

export const newsArticleSchema = z
  .object({
    title: z.string().trim().min(1, "Vui lòng nhập tiêu đề.").max(180),
    slug: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập đường dẫn bài viết.")
      .max(200)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Đường dẫn chỉ gồm chữ thường, số và dấu gạch ngang.",
      ),
    excerpt: z.string().trim().min(1, "Vui lòng nhập mô tả ngắn.").max(320),
    seoTitle: z.string().trim().max(180),
    seoDescription: z.string().trim().max(320),
    category: z.string().trim().min(1, "Vui lòng chọn chuyên mục.").max(80),
    content: editorDocumentSchema,
    coverImageUrl: z.union([
      z.literal(""),
      z
        .string()
        .url()
        .max(2048)
        .refine((value) => {
          try {
            const imageUrl = new URL(value);
            return (
              imageUrl.protocol === "https:" &&
              ["res.cloudinary.com", "images.unsplash.com"].includes(
                imageUrl.hostname,
              )
            );
          } catch {
            return false;
          }
        }, "Ảnh bìa phải dùng HTTPS từ Cloudinary hoặc Unsplash."),
    ]),
    coverImagePublicId: z.union([
      z.literal(""),
      z.string().regex(/^xehomnay\/news\/[0-9a-f-]{36}$/),
    ]),
    coverImageAlt: z.string().trim().max(200),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
    isFeatured: z.boolean(),
  })
  .superRefine((article, context) => {
    if (article.coverImagePublicId && !article.coverImageUrl) {
      context.addIssue({
        code: "custom",
        path: ["coverImageUrl"],
        message: "Thiếu đường dẫn ảnh bìa.",
      });
    }
    if (article.coverImagePublicId && article.coverImageUrl) {
      const imageUrl = new URL(article.coverImageUrl);
      if (
        imageUrl.hostname !== "res.cloudinary.com" ||
        !imageUrl.pathname.includes(article.coverImagePublicId)
      ) {
        context.addIssue({
          code: "custom",
          path: ["coverImageUrl"],
          message: "Ảnh bìa Cloudinary không hợp lệ.",
        });
      }
    }
  });

export type NewsArticleInput = z.infer<typeof newsArticleSchema>;
