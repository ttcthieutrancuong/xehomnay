import "server-only";

import { formatCarName } from "@/features/cars/constants";
import { prisma } from "@/server/prisma";

export type AdminDashboardActivity = {
  date: string;
  carCount: number;
  categoryCount: number;
  articleCount: number;
};

export type AdminDashboardRecentItem = {
  id: number;
  title: string;
  type: "car" | "category" | "article";
  href: string;
  status: string;
  statusColor: "blue" | "green" | "gray" | "orange";
  createdAt: Date;
};

export async function getAdminDashboardData() {
  const [
    carStatuses,
    categoryStatuses,
    articleStatuses,
    cars,
    categories,
    articles,
    dailyRows,
  ] = await Promise.all([
    prisma.car.groupBy({
      by: ["isActive"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.category.groupBy({
      by: ["isActive"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.newsArticle.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.car.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        brand: true,
        model: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
    }),
    prisma.category.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true, isActive: true, createdAt: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
    }),
    prisma.newsArticle.findMany({
      where: { deletedAt: null },
      select: { id: true, title: true, status: true, createdAt: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
    }),
    prisma.$queryRaw<
      Array<{
        date: string;
        type: "car" | "category" | "article";
        count: number;
      }>
    >`
      WITH days AS (
        SELECT generate_series(
          date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '6 days',
          date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh'),
          interval '1 day'
        )::date AS day
      ), activity AS (
        SELECT ("createdAt" + interval '7 hours')::date AS day,
          'car'::text AS type, count(*)::int AS count
        FROM "Car"
        WHERE "deletedAt" IS NULL
          AND "createdAt" >= date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '6 days' - interval '7 hours'
        GROUP BY 1
        UNION ALL
        SELECT ("createdAt" + interval '7 hours')::date AS day,
          'category'::text AS type, count(*)::int AS count
        FROM "Category"
        WHERE "deletedAt" IS NULL
          AND "createdAt" >= date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '6 days' - interval '7 hours'
        GROUP BY 1
        UNION ALL
        SELECT ("createdAt" + interval '7 hours')::date AS day,
          'article'::text AS type, count(*)::int AS count
        FROM "NewsArticle"
        WHERE "deletedAt" IS NULL
          AND "createdAt" >= date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '6 days' - interval '7 hours'
        GROUP BY 1
      ), types(type) AS (
        VALUES ('car'::text), ('category'::text), ('article'::text)
      )
      SELECT to_char(days.day, 'YYYY-MM-DD') AS date,
        types.type,
        coalesce(activity.count, 0)::int AS count
      FROM days
      CROSS JOIN types
      LEFT JOIN activity ON activity.day = days.day AND activity.type = types.type
      ORDER BY days.day, types.type
    `,
  ]);

  const totalCars = carStatuses.reduce(
    (total, group) => total + group._count._all,
    0,
  );
  const activeCars =
    carStatuses.find((group) => group.isActive)?._count._all ?? 0;
  const totalCategories = categoryStatuses.reduce(
    (total, group) => total + group._count._all,
    0,
  );
  const activeCategories =
    categoryStatuses.find((group) => group.isActive)?._count._all ?? 0;
  const totalArticles = articleStatuses.reduce(
    (total, group) => total + group._count._all,
    0,
  );
  const publishedArticles =
    articleStatuses.find((group) => group.status === "PUBLISHED")?._count
      ._all ?? 0;

  const activityByDate = new Map<string, AdminDashboardActivity>();
  for (const row of dailyRows) {
    const activity = activityByDate.get(row.date) ?? {
      date: row.date,
      carCount: 0,
      categoryCount: 0,
      articleCount: 0,
    };
    if (row.type === "car") activity.carCount = row.count;
    if (row.type === "category") activity.categoryCount = row.count;
    if (row.type === "article") activity.articleCount = row.count;
    activityByDate.set(row.date, activity);
  }

  const recentItems: AdminDashboardRecentItem[] = [
    ...cars.map((car) => ({
      id: car.id,
      title: formatCarName(car),
      type: "car" as const,
      href: `/admin/xe/${car.id}`,
      status: car.isActive ? "Đang hiển thị" : "Đang ẩn",
      statusColor: car.isActive ? ("green" as const) : ("gray" as const),
      createdAt: car.createdAt,
    })),
    ...categories.map((category) => ({
      id: category.id,
      title: category.name,
      type: "category" as const,
      href: `/admin/danh-muc/${category.id}`,
      status: category.isActive ? "Đang hiển thị" : "Đang ẩn",
      statusColor: category.isActive ? ("green" as const) : ("gray" as const),
      createdAt: category.createdAt,
    })),
    ...articles.map((article) => ({
      id: article.id,
      title: article.title,
      type: "article" as const,
      href: `/admin/tin-tuc/${article.id}`,
      status:
        article.status === "PUBLISHED"
          ? "Đã xuất bản"
          : article.status === "ARCHIVED"
            ? "Đã lưu trữ"
            : "Bản nháp",
      statusColor:
        article.status === "PUBLISHED"
          ? ("blue" as const)
          : article.status === "ARCHIVED"
            ? ("gray" as const)
            : ("orange" as const),
      createdAt: article.createdAt,
    })),
  ]
    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
    .slice(0, 6);

  return {
    metrics: {
      totalCars,
      activeCars,
      totalCategories,
      activeCategories,
      totalArticles,
      publishedArticles,
    },
    activity: [...activityByDate.values()],
    recentItems,
    generatedAt: new Date(),
  };
}
