"use client";

import {
  ActionIcon,
  Badge,
  Button,
  Checkbox,
  Group,
  Loader,
  MultiSelect,
  Paper,
  Popover,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import {
  IconAdjustmentsHorizontal,
  IconArrowsMaximize,
  IconFilterOff,
  IconSearch,
  IconSettings,
  IconX,
} from "@tabler/icons-react";
import type {
  ColumnFiltersState,
  ReactTable,
  RowData,
  Updater,
} from "@tanstack/react-table";
import type { ReactNode } from "react";
import type { DataTableFilter } from "./data-table.types";
import { dataTableFeatures } from "./table-features";

type DataTableToolbarProps<TData extends RowData> = {
  table: ReactTable<typeof dataTableFeatures, TData>;
  filters: DataTableFilter[];
  activeFilters: ColumnFiltersState;
  onFiltersChange: (updater: Updater<ColumnFiltersState>) => void;
  search: string;
  searchPlaceholder?: string;
  onSearchChange: (value: string) => void;
  isFetching: boolean;
  isInitialLoading: boolean;
  isDebouncingSearch: boolean;
  isStaleError: boolean;
  enableColumnVisibility?: boolean;
  toolbarActions?: ReactNode;
  selectedRows: TData[];
  bulkActions?: (selectedRows: TData[], clear: () => void) => ReactNode;
  stale: boolean;
  clearAll: () => void;
};

export function DataTableToolbar<TData extends RowData>({
  table,
  filters,
  activeFilters,
  onFiltersChange,
  search,
  searchPlaceholder,
  onSearchChange,
  isFetching,
  isInitialLoading,
  isDebouncingSearch,
  isStaleError,
  enableColumnVisibility,
  toolbarActions,
  selectedRows,
  bulkActions,
  stale,
  clearAll,
}: DataTableToolbarProps<TData>) {
  return (
    <Paper radius={0} className="data-table__toolbar">
      <Group justify="space-between" align="center" gap="sm" wrap="wrap">
        <Group
          gap="sm"
          style={{ flex: 1 }}
          wrap="wrap"
          className="data-table__filters"
        >
          <TextInput
            size="sm"
            aria-label="Tìm kiếm trong bảng"
            leftSection={<IconSearch size={17} />}
            placeholder={searchPlaceholder ?? "Tìm kiếm..."}
            value={search}
            onChange={(event) => onSearchChange(event.currentTarget.value)}
            w={{ base: "100%", sm: 250, md: 300 }}
          />
          {filters.map((filter) => {
            const current = activeFilters.find(
              (item) => item.id === filter.id,
            )?.value;
            if (filter.type === "multiSelect") {
              const selectedValues = Array.isArray(current)
                ? (current as string[])
                : [];

              return (
                <Group key={filter.id} gap={4} wrap="nowrap">
                  <MultiSelect
                    size="sm"
                    aria-label={filter.label}
                    placeholder={filter.label}
                    data={filter.options}
                    value={selectedValues}
                    onChange={(value) =>
                      onFiltersChange((old) => [
                        ...old.filter((entry) => entry.id !== filter.id),
                        ...(value.length ? [{ id: filter.id, value }] : []),
                      ])
                    }
                    clearable
                    searchable
                    styles={{
                      pillsList: {
                        maxWidth: "100%",
                        minWidth: 0,
                        flexWrap: "nowrap",
                        overflowX: "auto",
                        overflowY: "hidden",
                      },
                    }}
                    w={{ base: "100%", xs: 170 }}
                  />
                  {selectedValues.length > 0 && (
                    <Popover position="bottom-start" withArrow shadow="md">
                      <Popover.Target>
                        <ActionIcon
                          variant="subtle"
                          color="gray"
                          size="sm"
                          aria-label={`Xem các giá trị ${filter.label} đang lọc`}
                        >
                          <IconArrowsMaximize size={16} />
                        </ActionIcon>
                      </Popover.Target>
                      <Popover.Dropdown w={280}>
                        <Stack gap="xs">
                          <Text size="sm" fw={600}>
                            {filter.label} đang lọc
                          </Text>
                          <ScrollArea h={Math.min(selectedValues.length * 36, 216)}>
                            <Stack gap={4}>
                              {selectedValues.map((selectedValue) => {
                                const option = filter.options.find(
                                  (item) => item.value === selectedValue,
                                );

                                return (
                                  <Group
                                    key={selectedValue}
                                    justify="space-between"
                                    wrap="nowrap"
                                  >
                                    <Badge
                                      variant="light"
                                      color="blue"
                                      radius="sm"
                                      styles={{
                                        root: { maxWidth: 220 },
                                        label: { textOverflow: "ellipsis" },
                                      }}
                                    >
                                      {option?.label ?? selectedValue}
                                    </Badge>
                                    <ActionIcon
                                      variant="subtle"
                                      color="gray"
                                      size="sm"
                                      aria-label={`Bỏ ${option?.label ?? selectedValue}`}
                                      onClick={() => {
                                        const nextValues = selectedValues.filter(
                                          (item) => item !== selectedValue,
                                        );
                                        onFiltersChange((old) => [
                                          ...old.filter(
                                            (entry) => entry.id !== filter.id,
                                          ),
                                          ...(nextValues.length
                                            ? [
                                                {
                                                  id: filter.id,
                                                  value: nextValues,
                                                },
                                              ]
                                            : []),
                                        ]);
                                      }}
                                    >
                                      <IconX size={14} />
                                    </ActionIcon>
                                  </Group>
                                );
                              })}
                            </Stack>
                          </ScrollArea>
                        </Stack>
                      </Popover.Dropdown>
                    </Popover>
                  )}
                </Group>
              );
            }
            if (filter.type === "select") {
              return (
                <Select
                  key={filter.id}
                  size="sm"
                  aria-label={filter.label}
                  placeholder={filter.label}
                  data={filter.options}
                  value={
                    typeof current === "string"
                      ? current
                      : Array.isArray(current) && current.length === 1
                        ? String(current[0])
                        : filter.defaultValue ?? null
                  }
                  onChange={(value) =>
                    onFiltersChange((old) => [
                      ...old.filter((entry) => entry.id !== filter.id),
                      ...(value && value !== filter.defaultValue
                        ? [{ id: filter.id, value }]
                        : []),
                    ])
                  }
                  clearable={filter.clearable ?? true}
                  w={{ base: "100%", xs: 160 }}
                />
              );
            }
            return (
              <Group
                key={filter.id}
                gap={6}
                wrap="wrap"
                className="data-table__date-filter"
              >
                <Group gap={6} wrap="nowrap" c="dimmed">
                  <IconAdjustmentsHorizontal size={15} />
                  <Text size="xs" fw={600}>
                    {filter.label}
                  </Text>
                </Group>
                <TextInput
                  size="sm"
                  type="date"
                  aria-label={`${filter.label} từ ngày`}
                  value={Array.isArray(current) ? String(current[0] ?? "") : ""}
                  onChange={(event) => {
                    const next = [
                      event.currentTarget.value,
                      Array.isArray(current) ? String(current[1] ?? "") : "",
                    ];
                    onFiltersChange((old) => [
                      ...old.filter((entry) => entry.id !== filter.id),
                      ...(next.some(Boolean)
                        ? [{ id: filter.id, value: next }]
                        : []),
                    ]);
                  }}
                  w={{ base: 132, sm: 142 }}
                />
                <TextInput
                  size="sm"
                  type="date"
                  aria-label={`${filter.label} đến ngày`}
                  value={Array.isArray(current) ? String(current[1] ?? "") : ""}
                  onChange={(event) => {
                    const next = [
                      Array.isArray(current) ? String(current[0] ?? "") : "",
                      event.currentTarget.value,
                    ];
                    onFiltersChange((old) => [
                      ...old.filter((entry) => entry.id !== filter.id),
                      ...(next.some(Boolean)
                        ? [{ id: filter.id, value: next }]
                        : []),
                    ]);
                  }}
                  w={{ base: 132, sm: 142 }}
                />
              </Group>
            );
          })}
        </Group>
        <Group gap="sm" wrap="nowrap">
          {toolbarActions}
          {enableColumnVisibility && (
            <Popover position="bottom-end" withArrow shadow="md">
              <Popover.Target>
                <Button
                  size="xs"
                  variant="light"
                  color="blue"
                  leftSection={<IconSettings size={15} />}
                >
                  Cột hiển thị
                </Button>
              </Popover.Target>
              <Popover.Dropdown>
                <Stack gap="xs">
                  {table.getAllLeafColumns().map((column) => (
                    <Checkbox
                      key={column.id}
                      size="xs"
                      label={
                        typeof column.columnDef.header === "string"
                          ? column.columnDef.header
                          : column.id
                      }
                      checked={column.getIsVisible()}
                      onChange={column.getToggleVisibilityHandler()}
                    />
                  ))}
                </Stack>
              </Popover.Dropdown>
            </Popover>
          )}
        </Group>
      </Group>
      {(activeFilters.length > 0 ||
        Boolean(search) ||
        isInitialLoading ||
        isDebouncingSearch ||
        isFetching ||
        isStaleError) && (
        <Group
          mt="sm"
          justify="space-between"
          align="center"
          gap="sm"
          wrap="wrap"
        >
          {(activeFilters.length > 0 || Boolean(search)) && (
            <Button
              size="xs"
              variant="subtle"
              color="gray"
              leftSection={<IconFilterOff size={14} />}
              onClick={clearAll}
            >
              Xóa tìm kiếm và bộ lọc
            </Button>
          )}
          <Group
            gap="xs"
            wrap="nowrap"
            className="data-table__result-count"
            aria-live="polite"
            aria-atomic="true"
          >
            {isInitialLoading || isDebouncingSearch || isFetching ? (
              <>
                <Loader size={14} />
                <Text size="sm" c="dimmed">
                  {isInitialLoading
                    ? "Đang tải dữ liệu"
                    : isDebouncingSearch
                      ? "Đang chờ tìm kiếm"
                      : "Đang cập nhật kết quả"}
                </Text>
              </>
            ) : isStaleError ? (
              <Text size="sm" c="dimmed">
                Dữ liệu chưa được cập nhật
              </Text>
            ) : null}
          </Group>
        </Group>
      )}
      {selectedRows.length > 0 && bulkActions && (
        <Group mt="sm" gap="xs">
          <Group inert={stale} aria-disabled={stale}>
            {bulkActions(selectedRows, () => table.resetRowSelection())}
          </Group>
        </Group>
      )}
    </Paper>
  );
}
