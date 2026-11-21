import { imageAssets } from "../../src/lib/image-assets";
import type { Prisma } from "../../src/generated/prisma/client";

const articles = [
  { slug: "chuan-bi-thong-tin-khi-thue-xe-du-lich", title: "Trước khi đặt xe du lịch: 5 thông tin cần chuẩn bị", category: "Cẩm nang thuê xe", excerpt: "Ngày đi, điểm đón, số hành khách và hành lý giúp bạn nhận tư vấn đúng nhu cầu ngay từ đầu.", image: imageAssets.minibus, paragraphs: ["Một cuộc trao đổi thuê xe sẽ thuận lợi hơn khi lịch trình đủ rõ. Hãy chuẩn bị ngày đi, giờ đón, điểm đến và thời gian dự kiến kết thúc.", "Cho biết số người lớn, trẻ em và lượng hành lý. Với vali lớn hoặc vật dụng cồng kềnh, hãy báo trước để cân đối chỗ ngồi và khoang hành lý.", "Nêu hình thức thuê có tài xế hay tự lái, các điểm dừng và yêu cầu riêng. Trước khi chốt, xác nhận loại xe, chi phí, thời gian phục vụ và điều kiện phát sinh."] },
  { slug: "chon-xe-theo-so-hanh-khach-va-hanh-ly", title: "Chọn xe theo số người và hành lý: cần lưu ý gì?", category: "Kinh nghiệm di chuyển", excerpt: "Số chỗ ngồi chỉ là một phần; hành lý và quãng đường cũng quyết định chiếc xe phù hợp.", image: imageAssets.mpv, paragraphs: ["Hãy tính đủ số người tham gia, kể cả trẻ nhỏ và thành viên có thể đi cùng vào phút cuối. Nếu có người lớn tuổi, ưu tiên việc lên xuống xe thuận tiện.", "Ước lượng vali, xe đẩy trẻ em và đồ cồng kềnh. Xe đủ ghế nhưng thiếu chỗ để hành lý vẫn có thể làm chuyến đi kém thoải mái.", "Chia sẻ lộ trình, thời gian ngồi xe và nhu cầu có tài xế hay tự lái để được tư vấn phương án thực tế."] },
  { slug: "dat-xe-don-san-bay-can-thong-nhat-gi", title: "Đặt xe đón sân bay: 5 thông tin cần thống nhất", category: "Kinh nghiệm di chuyển", excerpt: "Mã chuyến bay, nhà ga, điểm gặp và số liên hệ nên được xác nhận trước ngày khởi hành.", image: imageAssets.sedan, paragraphs: ["Cung cấp ngày bay, hãng bay, mã chuyến và giờ dự kiến. Khi chuyến bay thay đổi, hãy cập nhật sớm để hai bên điều chỉnh thời gian đón.", "Xác nhận rõ nhà ga, cửa ra hoặc điểm hẹn cụ thể. Tên sân bay chung chung thường chưa đủ để tìm đúng vị trí.", "Thống nhất số hành khách, hành lý, người liên hệ và cách xử lý khi chuyến bay trễ để việc đón khách thuận lợi hơn."] },
  { slug: "thue-xe-theo-chuyen-hay-theo-thang", title: "Thuê xe theo chuyến hay theo tháng? Chọn theo nhu cầu", category: "Cẩm nang thuê xe", excerpt: "Tần suất di chuyển, lịch trình và thời gian thuê giúp bạn cân nhắc hình thức phù hợp.", image: imageAssets.suv, paragraphs: ["Thuê theo chuyến phù hợp lịch trình không thường xuyên như du lịch, sự kiện hoặc công tác phát sinh.", "Nếu cần xe lặp lại theo lịch ổn định, hãy trao đổi phương án thuê tháng với số ngày sử dụng, khung giờ, tuyến đường và hình thức có tài xế hay tự lái.", "So sánh tổng thời gian dùng xe, mức linh hoạt, chi phí và điều kiện đi kèm trên cùng một nhu cầu thực tế."] },
  { slug: "kinh-nghiem-thue-xe-di-tinh", title: "Thuê xe đi tỉnh: lên lịch trình để chuyến đi nhẹ nhàng", category: "Kinh nghiệm di chuyển", excerpt: "Điểm dừng, giờ khởi hành và thời gian chờ là những chi tiết nên trao đổi trước chuyến đi.", image: imageAssets.suv, paragraphs: ["Với chuyến đi liên tỉnh, hãy gửi điểm đón, điểm đến, ngày về và các điểm dừng dự kiến. Lịch trình càng rõ, phương án xe càng sát nhu cầu.", "Nên thống nhất giờ khởi hành, thời gian chờ, khả năng thay đổi lộ trình và đầu mối liên hệ trong đoàn.", "Nếu đi nhiều ngày hoặc qua nhiều tỉnh, hãy báo toàn bộ kế hoạch từ đầu để được xác nhận điều kiện phục vụ và chi phí."] },
  { slug: "luu-y-khi-thue-xe-tu-lai", title: "Thuê xe tự lái: hồ sơ và điều kiện nên hỏi trước", category: "Cẩm nang thuê xe", excerpt: "Tìm hiểu giấy tờ, đặt cọc, giới hạn sử dụng và quy trình nhận trả xe trước khi xác nhận.", image: imageAssets.sedan, paragraphs: ["Điều kiện thuê có thể khác nhau theo đơn vị và dòng xe. Hãy hỏi rõ giấy phép lái xe, giấy tờ tùy thân và các hồ sơ cần chuẩn bị.", "Trước khi nhận xe, thống nhất tiền đặt cọc, thời hạn thuê, giới hạn quãng đường, nhiên liệu và cách tính phí khi trả muộn.", "Cùng kiểm tra tình trạng xe, chụp lại các vị trí có sẵn vết xước và xác nhận quy trình bàn giao để hai bên có thông tin rõ ràng."] },
  { slug: "chon-xe-cho-doan-dong", title: "Đoàn đông nên chọn xe bao nhiêu chỗ?", category: "Tư vấn chọn xe", excerpt: "Cân đối số khách, hành lý và độ dài hành trình để chọn phương tiện thoải mái cho cả đoàn.", image: imageAssets.minibus, paragraphs: ["Hãy chốt số người tham gia trước, sau đó tính thêm không gian cho hành lý. Đoàn có nhiều vali thường cần phương án rộng hơn số ghế tối thiểu.", "Xe 16, 29 hoặc 45 chỗ phục vụ quy mô đoàn khác nhau. Điểm đón, đường vào và lịch trình cũng ảnh hưởng đến lựa chọn.", "Gửi số khách, ngày đi, điểm đến và hành lý cho đơn vị vận chuyển để được tư vấn loại xe phù hợp thay vì chỉ chọn theo số chỗ."] },
  { slug: "thue-xe-phuc-vu-doanh-nghiep", title: "Doanh nghiệp cần chuẩn bị gì khi thuê xe định kỳ?", category: "Dịch vụ doanh nghiệp", excerpt: "Tuyến đường, khung giờ, số người và đầu mối điều phối là nền tảng để xây dựng phương án xe tháng.", image: imageAssets.mpv, paragraphs: ["Tổng hợp địa điểm đón trả, giờ hoạt động, số nhân sự theo từng tuyến và ngày sử dụng trong tuần.", "Chỉ định đầu mối cập nhật thay đổi và cách thông báo khi lịch làm việc hoặc số người thay đổi.", "Trao đổi rõ thời hạn hợp đồng, phương án thay xe, tiêu chuẩn phục vụ và cách đối soát để vận hành ổn định."] },
  { slug: "thue-xe-cuoi-hoi-can-luu-y", title: "Thuê xe cưới hỏi: thống nhất lịch trình trong ngày", category: "Dịch vụ sự kiện", excerpt: "Thời gian làm lễ, điểm đón gia đình và lịch trình dự phòng cần được tính trước ngày cưới.", image: imageAssets.sedan, paragraphs: ["Lễ cưới thường có nhiều mốc giờ và địa điểm. Hãy ghi rõ giờ tập trung, nơi đón, nơi làm lễ và các điểm cần di chuyển.", "Báo số lượng người, trang phục hoặc đồ cần mang theo để bố trí phương tiện thuận tiện.", "Thống nhất thời gian chờ, người phụ trách đoàn và số điện thoại liên hệ trong ngày để xử lý nhanh nếu lịch thay đổi."] },
  { slug: "bao-gia-thue-xe-phu-thuoc-vao-dau", title: "Giá thuê xe phụ thuộc vào những yếu tố nào?", category: "Cẩm nang thuê xe", excerpt: "Dòng xe, thời gian sử dụng, quãng đường và lịch trình đều ảnh hưởng đến báo giá cụ thể.", image: imageAssets.hero, paragraphs: ["Giá tham khảo theo ngày giúp bạn hình dung ban đầu; chi phí thực tế cần dựa trên lịch trình và loại xe.", "Thời gian thuê, số ngày, quãng đường, điểm đón trả, thời gian chờ và các khoản phí tuyến đường có thể làm thay đổi báo giá.", "Khi yêu cầu tư vấn, hãy cung cấp lịch trình đầy đủ và hỏi rõ các khoản đã bao gồm để dễ so sánh và chủ động ngân sách."] },
] as const;

function toEditorDocument(paragraphs: readonly string[]): Prisma.InputJsonValue {
  return {
    type: "doc",
    content: paragraphs.map((text) => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    })),
  };
}

export async function seedNewsArticles(prisma: Prisma.TransactionClient) {
  const author = await prisma.user.findFirst({
    where: { role: "ADMIN", deletedAt: null },
    orderBy: { id: "asc" },
    select: { id: true },
  });
  const now = new Date();
  for (const [index, article] of articles.entries()) {
    await prisma.newsArticle.create({
      data: {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        seoTitle: article.title,
        seoDescription: article.excerpt,
        category: article.category,
        content: toEditorDocument(article.paragraphs),
        coverImageUrl: article.image,
        coverImageAlt: `Ảnh minh họa bài viết: ${article.title}`,
        status: "PUBLISHED",
        isFeatured: index < 3,
        publishedAt: new Date(now.getTime() - index * 86400000),
        authorId: author?.id ?? null,
      },
    });
  }
  console.info(`Đã tạo ${articles.length} bài viết có nội dung, SEO và ảnh bìa.`);
}
