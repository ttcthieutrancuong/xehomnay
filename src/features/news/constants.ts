export const NEWS_ARTICLE_CATEGORIES = [
  "Cẩm nang thuê xe",
  "Kinh nghiệm di chuyển",
  "Tin tức thị trường",
  "Du lịch & điểm đến",
] as const;

export const EMPTY_NEWS_CONTENT = {
  type: "doc",
  content: [{ type: "paragraph" }],
} as const;
