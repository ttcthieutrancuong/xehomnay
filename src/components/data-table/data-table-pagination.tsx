import { Group, Pagination, Select, Skeleton, Text } from "@mantine/core";
import type { PaginationState } from "@tanstack/react-table";

type DataTablePaginationProps = {
  pagination: PaginationState;
  pageCount: number;
  rowCount: number;
  onChange: (pagination: PaginationState) => void;
  isLoading?: boolean;
  isUpdating?: boolean;
  isStaleError?: boolean;
  disabled?: boolean;
};

export function DataTablePagination({
  pagination,
  pageCount,
  rowCount,
  onChange,
  isLoading = false,
  isUpdating = false,
  isStaleError = false,
  disabled = false,
}: DataTablePaginationProps) {
  const firstRow =
    rowCount === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1;
  const lastRow = Math.min(
    (pagination.pageIndex + 1) * pagination.pageSize,
    rowCount,
  );

  if (isLoading) {
    return (
      <Group
        justify="space-between"
        className="data-table__pagination"
        wrap="wrap"
        aria-label="Đang tải phân trang"
        aria-hidden="true"
      >
        <Group gap="xs">
          <Skeleton height={14} width={110} />
          <Skeleton height={36} width={82} radius="sm" />
        </Group>
        <Skeleton height={14} width={190} />
        <Group gap="md">
          <Skeleton height={14} width={72} />
          <Skeleton height={32} width={128} radius="sm" />
        </Group>
      </Group>
    );
  }

  return (
    <Group
      justify="space-between"
      className="data-table__pagination"
      wrap="wrap"
    >
      <Group gap="xs">
        <Text size="sm" c="dimmed">
          Số dòng mỗi trang
        </Text>
        <Select
          size="sm"
          aria-label="Số dòng mỗi trang"
          data={["10", "20", "50"]}
          value={String(pagination.pageSize)}
          disabled={disabled}
          onChange={(value) =>
            onChange({ pageIndex: 0, pageSize: Number(value ?? 10) })
          }
          w={82}
        />
      </Group>
      <Text size="sm" c="dimmed" className="data-table__range-count">
        {isStaleError
          ? "Dữ liệu chưa được cập nhật"
          : isUpdating
          ? "Đang cập nhật kết quả…"
          : rowCount === 0
          ? "Chưa có bản ghi"
          : `Hiển thị ${firstRow}–${lastRow} trong ${rowCount} bản ghi`}
      </Text>
      <Group gap="md">
        <Text size="sm" c="dimmed">
          Trang {pagination.pageIndex + 1} / {pageCount}
        </Text>
        <Pagination
          total={pageCount}
          value={pagination.pageIndex + 1}
          disabled={disabled}
          onChange={(page) => onChange({ ...pagination, pageIndex: page - 1 })}
          size="sm"
          withControls
        />
      </Group>
    </Group>
  );
}
