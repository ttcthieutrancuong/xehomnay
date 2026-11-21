import { z } from "zod";

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => value === "" || value.startsWith("https://"),
    "Đường dẫn cần dùng HTTPS.",
  );

const bannerUrlSchema = optionalHttpsUrl.refine((value) => {
  if (!value || value.startsWith("/")) return !value.startsWith("//");
  try {
    return ["res.cloudinary.com", "images.unsplash.com"].includes(
      new URL(value).hostname,
    );
  } catch {
    return false;
  }
}, "Banner cần dùng Cloudinary, Unsplash hoặc đường dẫn nội bộ.");

export const siteSettingsSchema = z.object({
  phonePrimary: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập số điện thoại.")
    .max(40)
    .refine(
      (value) => value.replace(/\D/g, "").length >= 8,
      "Số điện thoại chưa hợp lệ.",
    ),
  phoneSecondary: z
    .string()
    .trim()
    .max(40)
    .refine(
      (value) => !value || value.replace(/\D/g, "").length >= 8,
      "Số điện thoại chưa hợp lệ.",
    ),
  zaloUrl: z
    .string()
    .trim()
    .url("Đường dẫn Zalo không hợp lệ.")
    .max(500)
    .refine(
      (value) => value.startsWith("https://"),
      "Đường dẫn Zalo cần dùng HTTPS.",
    ),
  email: z.string().trim().email("Email không hợp lệ.").max(200),
  addressPrimary: z.string().trim().min(1, "Vui lòng nhập địa chỉ.").max(500),
  addressBranch: z.string().trim().max(500),
  facebookUrl: optionalHttpsUrl,
  youtubeUrl: optionalHttpsUrl,
  xUrl: optionalHttpsUrl,
  linkedinUrl: optionalHttpsUrl,
  bannerUrl: bannerUrlSchema,
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
