import type {
  DataTablePage,
  DataTableQueryState,
} from "@/components/data-table/data-table.types";

export type NewsArticleTableRow = Readonly<{
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}>;

export async function getNewsArticles({
  state,
  signal,
}: {
  state: DataTableQueryState;
  signal: AbortSignal;
}): Promise<DataTablePage<NewsArticleTableRow>> {
  const params = new URLSearchParams({
    page: String(state.pagination.pageIndex + 1),
    pageSize: String(state.pagination.pageSize),
  });
  if (state.globalFilter.trim())
    params.set("search", state.globalFilter.trim());
  const status = state.columnFilters.find(
    (filter) => filter.id === "status",
  )?.value;
  if (typeof status === "string" && status !== "all")
    params.set("status", status);
  const sort = state.sorting[0];
  if (sort) {
    params.set("sort", sort.id);
    params.set("direction", sort.desc ? "desc" : "asc");
  }

  const response = await fetch(`/api/admin/news?${params}`, { signal });
  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(
      result?.message ?? `Không thể tải bài viết (HTTP ${response.status}).`,
    );
  }
  return response.json() as Promise<DataTablePage<NewsArticleTableRow>>;
}
