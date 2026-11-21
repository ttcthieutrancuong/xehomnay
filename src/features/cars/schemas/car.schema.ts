import { z } from "zod";

const currentYear = new Date().getFullYear();

export const carSchema = z.object({
  brand: z.string().trim().min(1, "Vui lòng nhập hãng xe.").max(80),
  model: z.string().trim().min(1, "Vui lòng nhập dòng xe.").max(120),
  seatCount: z.number().int().min(1).max(100),
  modelYear: z
    .number()
    .int()
    .min(1950)
    .max(currentYear + 1),
  fuelType: z.enum(["GASOLINE", "DIESEL", "ELECTRIC", "HYBRID", "OTHER"]),
  transmission: z.enum(["AUTOMATIC", "MANUAL", "OTHER"]),
  mileageKm: z.number().int().min(0).nullable(),
  dailyPrice: z.number().int().min(1).nullable(),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .trim()
          .min(1, "Vui lòng nhập đường dẫn hình ảnh.")
          .max(2048)
          .refine(URL.canParse, "URL hình ảnh không hợp lệ."),
        publicId: z
          .string()
          .max(255)
          .regex(/^xehomnay\/cars\/[0-9a-f-]{36}$/)
          .nullable(),
        altText: z.string().trim().max(200),
        isPrimary: z.boolean(),
      }),
    )
    .max(20, "Mỗi xe có thể có tối đa 20 hình ảnh."),
  description: z.string().trim().max(3000, "Mô tả không được quá 3.000 ký tự."),
  categoryIds: z
    .array(z.number().int().positive())
    .min(1, "Vui lòng chọn ít nhất một danh mục dịch vụ.")
    .refine((ids) => new Set(ids).size === ids.length, "Danh mục bị trùng."),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
}).superRefine((car, context) => {
  if (car.images.length > 0 && car.images.filter((image) => image.isPrimary).length !== 1) {
    context.addIssue({
      code: "custom",
      path: ["images"],
      message: "Vui lòng chọn đúng một ảnh đại diện.",
    });
  }
  if (car.images.length > 0 && !car.images[0]?.isPrimary) {
    context.addIssue({
      code: "custom",
      path: ["images"],
      message: "Ảnh đầu tiên phải là ảnh đại diện.",
    });
  }
});

export type CarInput = z.infer<typeof carSchema>;
