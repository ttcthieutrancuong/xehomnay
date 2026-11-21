import type { Prisma } from "../../src/generated/prisma/client";

export const categories = [
  { name: "Xe du lịch", description: "Xe phục vụ tham quan, nghỉ dưỡng và hành trình gia đình; tư vấn số chỗ theo đoàn và hành lý." },
  { name: "Xe đưa đón sân bay", description: "Đưa đón sân bay theo giờ bay, nhà ga và điểm hẹn đã thống nhất trước chuyến đi." },
  { name: "Xe cưới hỏi", description: "Xe phục vụ lễ cưới, lễ hỏi và đưa đón gia đình trong ngày trọng đại." },
  { name: "Xe hợp đồng", description: "Thuê xe có tài xế theo chuyến, theo lịch trình riêng hoặc theo yêu cầu của đoàn." },
  { name: "Xe đi tỉnh", description: "Di chuyển liên tỉnh, công tác, thăm thân và các chuyến đi nhiều điểm." },
  { name: "Xe tháng doanh nghiệp", description: "Phương án xe định kỳ cho doanh nghiệp, đưa đón nhân sự hoặc phục vụ công việc." },
  { name: "Xe tự lái", description: "Thuê xe tự lái, chủ động thời gian và lịch trình; điều kiện thuê được xác nhận trực tiếp." },
  { name: "Xe sự kiện", description: "Xe phục vụ hội nghị, chương trình, đoàn khách và các sự kiện cần điều phối phương tiện." },
  { name: "Xe VIP", description: "Dòng xe tiện nghi cho tiếp đón đối tác, khách mời và hành trình cần trải nghiệm cao cấp." },
  { name: "Xe đưa đón học sinh", description: "Dịch vụ đưa đón theo tuyến và khung giờ được thống nhất với đơn vị hoặc gia đình." },
] as const;

export async function seedCategories(prisma: Prisma.TransactionClient) {
  const created = await Promise.all(
    categories.map((category) =>
      prisma.category.create({ data: category, select: { id: true, name: true } }),
    ),
  );
  console.info(`Đã tạo ${created.length} danh mục dịch vụ.`);
  return created;
}
