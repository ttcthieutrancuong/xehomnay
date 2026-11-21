"use client";

import { DataTable } from "@/components/data-table";
import { dataTableFeatures } from "@/components/data-table/table-features";
import { Badge, Box, Group, Image, Text, Tooltip } from "@mantine/core";
import { createColumnHelper } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { getCars } from "../api/get-cars";
import { formatCarName, getCarFuelLabel } from "../constants";
import { getCarImageDeliveryUrl } from "../image-url";
import type { Car } from "../types/car";

const columnHelper = createColumnHelper<typeof dataTableFeatures, Car>();
const dateFormatter = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" });
const currencyFormatter = new Intl.NumberFormat("vi-VN");
const statusOptions = [
  { label: "Tất cả", value: "all" },
  { label: "Đang hiển thị", value: "active" },
  { label: "Đang ẩn", value: "inactive" },
];
const seatOptions = [4, 7, 9, 16, 29, 35, 45].map((seatCount) => ({
  label: `${seatCount} chỗ`,
  value: String(seatCount),
}));
const carQueryKey = ["admin", "cars"] as const;
const carDefaultState = { sorting: [{ id: "createdAt", desc: true }] };

type CarTableProps = Readonly<{
  categoryOptions: { label: string; value: string }[];
}>;

export function CarTable({ categoryOptions }: CarTableProps) {
  const router = useRouter();
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor((car) => formatCarName(car), {
          id: "model",
          header: "Xe",
          cell: ({ row }) => {
            const car = row.original;
            const primaryImage =
              car.images.find((image) => image.isPrimary) ?? car.images[0];

            return (
              <Group gap="sm" wrap="nowrap">
                {primaryImage ? (
                  <Image
                    src={getCarImageDeliveryUrl(primaryImage.url, 104)}
                    alt={primaryImage.altText || formatCarName(car)}
                    w={52}
                    h={42}
                    radius="sm"
                    fit="cover"
                  />
                ) : (
                  <Box
                    w={52}
                    h={42}
                    bg="gray.1"
                    style={{ borderRadius: "var(--mantine-radius-sm)" }}
                  />
                )}
                <div>
                  <Text fw={650} c="blue.9" size="sm">
                    {formatCarName(car)}
                  </Text>
                  <Text size="xs" c="dimmed" mt={3}>
                    {car.modelYear} · {getCarFuelLabel(car.fuelType)}
                  </Text>
                </div>
              </Group>
            );
          },
          enableSorting: true,
          size: 250,
          minSize: 210,
          maxSize: 340,
        }),
        columnHelper.accessor("categories", {
          id: "categories",
          header: "Dịch vụ",
          cell: ({ getValue }) => {
            const names = getValue().map((category) => category.name);
            const label = names.join(", ");
            return (
              <Tooltip
                label={label}
                disabled={!label}
                multiline
                w={300}
                withArrow
              >
                <Text size="sm" c="gray.7" truncate="end" maw={280}>
                  {label || "—"}
                </Text>
              </Tooltip>
            );
          },
          enableSorting: false,
          size: 250,
          minSize: 180,
          maxSize: 320,
        }),
        columnHelper.accessor("seatCount", {
          header: "Số chỗ",
          cell: ({ getValue }) => <Text size="sm">{getValue()} chỗ</Text>,
          enableSorting: true,
          size: 110,
          minSize: 100,
          maxSize: 130,
        }),
        columnHelper.accessor("dailyPrice", {
          header: "Giá/ngày",
          cell: ({ getValue }) => {
            const price = getValue();
            return (
              <Text size="sm" fw={550}>
                {price ? `${currencyFormatter.format(price)} ₫` : "Liên hệ"}
              </Text>
            );
          },
          enableSorting: true,
          size: 170,
          minSize: 150,
          maxSize: 200,
        }),
        columnHelper.accessor("isActive", {
          header: "Trạng thái",
          cell: ({ getValue }) => (
            <Badge
              color={getValue() ? "teal" : "gray"}
              variant="light"
              radius="xl"
            >
              {getValue() ? "Đang hiển thị" : "Đang ẩn"}
            </Badge>
          ),
          enableSorting: true,
          size: 170,
          minSize: 150,
          maxSize: 190,
        }),
        columnHelper.accessor("createdAt", {
          header: "Ngày tạo",
          cell: ({ getValue }) => (
            <Text size="sm" c="gray.7" fw={500}>
              {dateFormatter.format(new Date(getValue()))}
            </Text>
          ),
          enableSorting: true,
          size: 170,
          minSize: 150,
          maxSize: 190,
        }),
      ]),
    [],
  );

  return (
    <DataTable
      mode="server"
      queryKey={carQueryKey}
      queryFn={getCars}
      columns={columns}
      getRowId={(car) => String(car.id)}
      searchPlaceholder="Tìm kiếm"
      filters={[
        {
          type: "select",
          id: "status",
          label: "Trạng thái",
          options: statusOptions,
          defaultValue: "all",
          clearable: false,
        },
        {
          type: "multiSelect",
          id: "seatCount",
          label: "Số chỗ",
          options: seatOptions,
        },
        {
          type: "multiSelect",
          id: "categories",
          label: "Dịch vụ",
          options: categoryOptions,
        },
      ]}
      urlState
      defaultState={carDefaultState}
      enableRowNumbers
      enableColumnVisibility
      stickyHeader
      firstColumnSkeleton="media"
      emptyMessage="Chưa có xe"
      onRowClick={(car) => router.push(`/admin/xe/${car.id}`)}
    />
  );
}
