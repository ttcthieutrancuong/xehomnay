import type { PublicCarCatalogFilters } from "@/features/cars/server/get-public-cars";
import { Badge, Box, Button, Group, Select, TextInput } from "@mantine/core";
import { IconAdjustments, IconSearch } from "@tabler/icons-react";
import Link from "next/link";

const sortOptions = [
  { value: "recommended", label: "Đề xuất" },
  { value: "price-asc", label: "Giá thấp đến cao" },
  { value: "price-desc", label: "Giá cao đến thấp" },
  { value: "seats-asc", label: "Số chỗ ít đến nhiều" },
];

type PublicCarCatalogFiltersProps = Readonly<{
  categoryId: number;
  filters: PublicCarCatalogFilters;
  seatOptions: number[];
}>;

export function PublicCarCatalogFilters({
  categoryId,
  filters,
  seatOptions,
}: PublicCarCatalogFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
    filters.seatCount ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.sort !== "recommended",
  );

  return (
    <Box
      component="form"
      id="car-filters"
      aria-label="Lọc danh sách xe"
      action={`/dich-vu/${categoryId}#danh-sach-xe`}
      method="get"
      p={{ base: "md", sm: "lg" }}
      style={{
        border: "1px solid var(--site-border)",
        borderRadius: "var(--mantine-radius-lg)",
        background: "var(--mantine-color-white)",
        boxShadow: "var(--site-shadow-soft)",
      }}
    >
      <Group align="flex-end" gap="sm" wrap="wrap">
        <TextInput
          name="search"
          label="Tìm xe"
          placeholder="Tên hãng hoặc mẫu xe"
          maxLength={120}
          defaultValue={filters.search}
          leftSection={<IconSearch size={17} />}
          style={{ flex: "2 1 230px" }}
        />
        <Select
          name="seatCount"
          label="Số chỗ"
          placeholder="Tất cả"
          data={seatOptions.map((seatCount) => ({
            value: String(seatCount),
            label: `${seatCount} chỗ`,
          }))}
          defaultValue={filters.seatCount ? String(filters.seatCount) : null}
          clearable
          searchable={seatOptions.length > 7}
          style={{ flex: "1 1 140px" }}
        />
        <TextInput
          name="minPrice"
          type="number"
          label="Giá từ (₫/ngày)"
          placeholder="Ví dụ: 500000"
          min={0}
          max={1_000_000_000}
          step={100_000}
          defaultValue={filters.minPrice ?? ""}
          style={{ flex: "1 1 160px" }}
        />
        <TextInput
          name="maxPrice"
          type="number"
          label="Đến (₫/ngày)"
          placeholder="Ví dụ: 1500000"
          min={0}
          max={1_000_000_000}
          step={100_000}
          defaultValue={filters.maxPrice ?? ""}
          style={{ flex: "1 1 160px" }}
        />
        <Select
          name="sort"
          label="Sắp xếp"
          data={sortOptions}
          defaultValue={filters.sort}
          allowDeselect={false}
          style={{ flex: "1 1 180px" }}
        />
        <Group gap="xs" mb={1}>
          <Button type="submit" leftSection={<IconAdjustments size={17} />}>
            Áp dụng
          </Button>
          {hasActiveFilters && (
            <Link
              href={`/dich-vu/${categoryId}#danh-sach-xe`}
              style={{
                alignSelf: "center",
                color: "var(--mantine-color-gray-7)",
                fontSize: "var(--mantine-font-size-sm)",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Xóa lọc
            </Link>
          )}
        </Group>
      </Group>
      {hasActiveFilters && (
        <Group gap="xs" mt="md" role="status" aria-live="polite">
          <Badge variant="light" color="blue" tt="none">
            Đang áp dụng bộ lọc
          </Badge>
          {filters.search && (
            <Badge variant="outline" color="gray" tt="none">
              Từ khóa: {filters.search}
            </Badge>
          )}
          {filters.seatCount && (
            <Badge variant="outline" color="gray" tt="none">
              {filters.seatCount} chỗ
            </Badge>
          )}
          {(filters.minPrice !== null || filters.maxPrice !== null) && (
            <Badge variant="outline" color="gray" tt="none">
              {filters.minPrice?.toLocaleString("vi-VN") ?? "0"} –{" "}
              {filters.maxPrice?.toLocaleString("vi-VN") ?? "không giới hạn"}{" "}
              ₫/ngày
            </Badge>
          )}
          {filters.sort !== "recommended" && (
            <Badge variant="outline" color="gray" tt="none">
              Sắp xếp:{" "}
              {sortOptions.find(({ value }) => value === filters.sort)?.label}
            </Badge>
          )}
        </Group>
      )}
    </Box>
  );
}
