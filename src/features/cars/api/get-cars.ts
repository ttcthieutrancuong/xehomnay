import type {
  DataTablePage,
  DataTableQueryState,
} from "@/components/data-table/data-table.types";
import type { Car } from "../types/car";

export async function getCars({
  state,
  signal,
}: {
  state: DataTableQueryState;
  signal: AbortSignal;
}): Promise<DataTablePage<Car>> {
  const params = new URLSearchParams({
    page: String(state.pagination.pageIndex + 1),
    pageSize: String(state.pagination.pageSize),
  });
  const search = state.globalFilter?.trim();
  if (search) params.set("search", search);

  const status = state.columnFilters.find(
    (filter) => filter.id === "status",
  )?.value;
  if (typeof status === "string" && status !== "all") {
    params.set("status", status);
  }

  const seatCount = state.columnFilters.find(
    (filter) => filter.id === "seatCount",
  )?.value;
  if (Array.isArray(seatCount) && seatCount.length) {
    params.set("seatCounts", seatCount.map(String).join(","));
  }

  const categoryIds = state.columnFilters.find(
    (filter) => filter.id === "categories",
  )?.value;
  if (Array.isArray(categoryIds) && categoryIds.length) {
    params.set("categories", categoryIds.map(String).join(","));
  }

  const sort = state.sorting[0];
  if (sort) {
    params.set("sort", sort.id);
    params.set("direction", sort.desc ? "desc" : "asc");
  }

  const response = await fetch(`/api/admin/cars?${params}`, { signal });
  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(
      result?.message ??
        `Không thể tải danh sách xe (HTTP ${response.status}).`,
    );
  }

  return response.json() as Promise<DataTablePage<Car>>;
}
