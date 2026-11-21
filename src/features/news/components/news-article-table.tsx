"use client";

import { DataTable } from "@/components/data-table";
import { dataTableFeatures } from "@/components/data-table/table-features";
import { Badge, Group, Stack, Text } from "@mantine/core";
import { createColumnHelper } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import {
  getNewsArticles,
  type NewsArticleTableRow,
} from "../api/get-news-articles";

const columnHelper = createColumnHelper<
  typeof dataTableFeatures,
  NewsArticleTableRow
>();
const dateFormatter = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" });
const statusLabels = {
  DRAFT: { label: "Bản nháp", color: "gray" },
  PUBLISHED: { label: "Đã đăng", color: "teal" },
  ARCHIVED: { label: "Đã lưu trữ", color: "orange" },
} as const;

export function NewsArticleTable() {
  const router = useRouter();
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("title", {
          header: "Bài viết",
          cell: ({ row }) => (
            <Stack gap={4}>
              <Group gap="xs" wrap="nowrap">
                <Text fw={650} c="blue.9" size="sm" lineClamp={1}>
                  {row.original.title}
                </Text>
                {row.original.isFeatured && (
                  <Badge size="xs" variant="light" color="blue">
                    Nổi bật
                  </Badge>
                )}
              </Group>
              <Text size="xs" c="dimmed" lineClamp={1}>
                /{row.original.slug}
              </Text>
            </Stack>
          ),
          enableSorting: true,
          size: 380,
          minSize: 260,
          maxSize: 520,
        }),
        columnHelper.accessor("category", {
          header: "Chuyên mục",
          cell: ({ getValue }) => (
            <Text size="sm" c="gray.7">
              {getValue()}
            </Text>
          ),
          enableSorting: false,
          size: 220,
          minSize: 170,
          maxSize: 300,
        }),
        columnHelper.accessor("status", {
          header: "Trạng thái",
          cell: ({ getValue }) => {
            const status = statusLabels[getValue()];
            return (
              <Badge color={status.color} variant="light" radius="xl">
                {status.label}
              </Badge>
            );
          },
          enableSorting: true,
          size: 170,
          minSize: 150,
          maxSize: 210,
        }),
        columnHelper.accessor("publishedAt", {
          header: "Ngày đăng",
          cell: ({ getValue }) => (
            <Text size="sm" c="gray.7">
              {getValue()
                ? dateFormatter.format(new Date(getValue()!))
                : "Chưa đăng"}
            </Text>
          ),
          enableSorting: true,
          size: 180,
          minSize: 155,
          maxSize: 210,
        }),
        columnHelper.accessor("updatedAt", {
          header: "Cập nhật",
          cell: ({ getValue }) => (
            <Text size="sm" c="gray.7">
              {dateFormatter.format(new Date(getValue()))}
            </Text>
          ),
          enableSorting: true,
          size: 180,
          minSize: 155,
          maxSize: 210,
        }),
      ]),
    [],
  );

  return (
    <DataTable
      mode="server"
      queryKey={["admin", "news"]}
      queryFn={getNewsArticles}
      columns={columns}
      getRowId={(article) => String(article.id)}
      searchPlaceholder="Tìm kiếm"
      filters={[
        {
          type: "select",
          id: "status",
          label: "Trạng thái",
          defaultValue: "all",
          clearable: false,
          options: [
            { label: "Tất cả", value: "all" },
            { label: "Bản nháp", value: "DRAFT" },
            { label: "Đã đăng", value: "PUBLISHED" },
            { label: "Đã lưu trữ", value: "ARCHIVED" },
          ],
        },
      ]}
      urlState
      defaultState={{ sorting: [{ id: "updatedAt", desc: true }] }}
      enableRowNumbers
      enableColumnVisibility
      stickyHeader
      emptyMessage="Chưa có bài viết"
      onRowClick={(article) => router.push(`/admin/tin-tuc/${article.id}`)}
    />
  );
}
