import { imageAssets } from "../../src/lib/image-assets";
import type { Prisma } from "../../src/generated/prisma/client";

const cars = [
  { brand: "Toyota", model: "Vios G", seatCount: 5, modelYear: 2023, fuelType: "GASOLINE" as const, transmission: "AUTOMATIC" as const, mileageKm: 28000, dailyPrice: 900000, description: "Sedan 5 chỗ gọn gàng, phù hợp đón sân bay, công tác nội thành và chuyến đi gia đình ít hành lý.", featured: true, photo: imageAssets.sedan, categories: ["Xe du lịch", "Xe đưa đón sân bay", "Xe tự lái"] },
  { brand: "Toyota", model: "Camry 2.0Q", seatCount: 5, modelYear: 2024, fuelType: "GASOLINE" as const, transmission: "AUTOMATIC" as const, mileageKm: 16000, dailyPrice: 1800000, description: "Sedan rộng rãi với khoang cabin êm ái, phù hợp tiếp đón đối tác, công tác và di chuyển đường dài.", featured: true, photo: imageAssets.sedan, categories: ["Xe hợp đồng", "Xe đi tỉnh", "Xe VIP"] },
  { brand: "Mitsubishi", model: "Xpander AT Premium", seatCount: 7, modelYear: 2024, fuelType: "GASOLINE" as const, transmission: "AUTOMATIC" as const, mileageKm: 19000, dailyPrice: 1300000, description: "MPV 7 chỗ linh hoạt cho gia đình, nhóm bạn hoặc chuyến du lịch cuối tuần; nên trao đổi trước về lượng hành lý.", featured: true, photo: imageAssets.mpv, categories: ["Xe du lịch", "Xe hợp đồng", "Xe tự lái"] },
  { brand: "Toyota", model: "Innova Cross", seatCount: 7, modelYear: 2025, fuelType: "HYBRID" as const, transmission: "AUTOMATIC" as const, mileageKm: 9000, dailyPrice: 1900000, description: "MPV đời mới với không gian 7 chỗ tiện nghi, phù hợp đưa đón sân bay, gia đình và khách doanh nghiệp.", featured: true, photo: imageAssets.mpv, categories: ["Xe du lịch", "Xe đưa đón sân bay", "Xe tháng doanh nghiệp"] },
  { brand: "Ford", model: "Everest Titanium", seatCount: 7, modelYear: 2023, fuelType: "DIESEL" as const, transmission: "AUTOMATIC" as const, mileageKm: 34000, dailyPrice: 2200000, description: "SUV 7 chỗ gầm cao cho hành trình liên tỉnh và gia đình cần khoang cabin rộng; giá tham khảo theo ngày.", featured: false, photo: imageAssets.suv, categories: ["Xe du lịch", "Xe đi tỉnh", "Xe VIP"] },
  { brand: "Hyundai", model: "Santa Fe Calligraphy", seatCount: 7, modelYear: 2024, fuelType: "GASOLINE" as const, transmission: "AUTOMATIC" as const, mileageKm: 21000, dailyPrice: 2400000, description: "SUV 7 chỗ tiện nghi cho chuyến đi gia đình, đón khách và lịch trình cần sự thoải mái trên đường dài.", featured: true, photo: imageAssets.suv, categories: ["Xe du lịch", "Xe hợp đồng", "Xe VIP"] },
  { brand: "Kia", model: "Carnival Signature", seatCount: 7, modelYear: 2024, fuelType: "DIESEL" as const, transmission: "AUTOMATIC" as const, mileageKm: 17000, dailyPrice: 2800000, description: "MPV cao cấp với lối lên xuống thuận tiện, phù hợp gia đình nhiều thế hệ, khách VIP và đưa đón sân bay.", featured: true, photo: imageAssets.mpv, categories: ["Xe đưa đón sân bay", "Xe hợp đồng", "Xe VIP"] },
  { brand: "Ford", model: "Transit Premium", seatCount: 16, modelYear: 2023, fuelType: "DIESEL" as const, transmission: "MANUAL" as const, mileageKm: 42000, dailyPrice: 2500000, description: "Minibus 16 chỗ dành cho đoàn công tác, tham quan và đưa đón sự kiện; lịch trình và điểm đón cần xác nhận.", featured: false, photo: imageAssets.minibus, categories: ["Xe du lịch", "Xe sự kiện", "Xe đi tỉnh"] },
  { brand: "Hyundai", model: "County 29 chỗ", seatCount: 29, modelYear: 2022, fuelType: "DIESEL" as const, transmission: "MANUAL" as const, mileageKm: 58000, dailyPrice: 3600000, description: "Xe đoàn 29 chỗ cho tour, sự kiện và chương trình doanh nghiệp; tư vấn theo số khách và hành trình thực tế.", featured: false, photo: imageAssets.minibus, categories: ["Xe du lịch", "Xe sự kiện", "Xe đưa đón học sinh"] },
  { brand: "Thaco", model: "Town 45 chỗ", seatCount: 45, modelYear: 2022, fuelType: "DIESEL" as const, transmission: "MANUAL" as const, mileageKm: 65000, dailyPrice: 5200000, description: "Xe khách 45 chỗ cho đoàn đông, du lịch và sự kiện; mức giá tham khảo, cần báo lịch trình để nhận tư vấn.", featured: false, photo: imageAssets.minibus, categories: ["Xe du lịch", "Xe sự kiện", "Xe đưa đón học sinh"] },
] as const;

export async function seedCars(
  prisma: Prisma.TransactionClient,
  categoryRows: Array<{ id: number; name: string }>,
) {
  const categoryByName = new Map(categoryRows.map(({ id, name }) => [name, id]));
  for (const car of cars) {
    const { photo, categories: categoryNames, featured, ...fields } = car;
    await prisma.car.create({
      data: {
        ...fields,
        isActive: true,
        isFeatured: featured,
        categories: { connect: categoryNames.map((name) => ({ id: categoryByName.get(name)! })) },
        images: {
          create: [
            { url: photo, altText: `${car.brand} ${car.model} – ảnh xe minh họa`, sortOrder: 0, isPrimary: true },
            { url: imageAssets.hero, altText: `Hình ảnh đội xe phục vụ ${car.brand} ${car.model}`, sortOrder: 1, isPrimary: false },
          ],
        },
      },
    });
  }
  console.info(`Đã tạo ${cars.length} xe cùng ${cars.length * 2} ảnh xe.`);
}
