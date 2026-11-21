import type { Prisma } from "../../src/generated/prisma/client";

export async function seedSiteSettings(prisma: Prisma.TransactionClient) {
  await prisma.siteSettings.create({
    data: {
      id: 1,
      phonePrimary: "085.234.2525",
      phoneSecondary: "0912 112 878",
      zaloUrl: "https://zalo.me/0852342525",
      email: "thuexe@todaytravel.vn",
      addressPrimary: "Số 10, ngõ 253 Nguyễn Khang, phường Yên Hòa, TP. Hà Nội",
      addressBranch: "Thôn Thượng Am, phường Hà Nam, tỉnh Ninh Bình",
      facebookUrl: "https://www.facebook.com/xehomnaycom/",
      youtubeUrl: "https://www.youtube.com/channel/UCT25FZJgBvYnjnHG8oEvr-w",
      xUrl: "https://x.com/xehomnay",
      linkedinUrl: "https://www.linkedin.com/in/xe-h%C3%B4m-nay-a6a485170",
      bannerUrl: "/images/banner/banner.png",
    },
  });
  console.info("Đã tạo thông tin website và đường dẫn liên hệ.");
}
