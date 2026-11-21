import { Box, Group, Stack, Text } from "@mantine/core";
import type { AdminDashboardActivity } from "../server/get-admin-dashboard-data";
import classes from "./admin-dashboard.module.css";

const chartSeries = [
  { key: "carCount", label: "Xe", color: "#2878e3" },
  { key: "categoryCount", label: "Danh mục", color: "#16a085" },
  { key: "articleCount", label: "Tin tức", color: "#8864d8" },
] as const;

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  weekday: "short",
  day: "numeric",
  month: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

const numberFormatter = new Intl.NumberFormat("vi-VN");

export function AdminDashboardActivityChart({
  activity,
}: Readonly<{ activity: AdminDashboardActivity[] }>) {
  const maxCount = Math.max(
    1,
    ...activity.flatMap((day) => [
      day.carCount,
      day.categoryCount,
      day.articleCount,
    ]),
  );
  const hasActivity = activity.some(
    (day) => day.carCount + day.categoryCount + day.articleCount > 0,
  );
  const chartHeight = 170;
  const baseY = 190;
  const groupWidth = 80;
  const groupGap = 8;
  const barWidth = 14;
  const chartWidth = activity.length * (groupWidth + groupGap);
  const axisTicks =
    maxCount < 3
      ? Array.from({ length: maxCount + 1 }, (_, index) => maxCount - index)
      : [maxCount, Math.round(maxCount / 2), 0];

  return (
    <Stack gap="md">
      <Group gap="lg" wrap="wrap" aria-label="Chú giải biểu đồ">
        {chartSeries.map((series) => (
          <Group key={series.key} gap={8} wrap="nowrap">
            <Box
              className={classes.legendDot}
              style={{ backgroundColor: series.color }}
            />
            <Text size="sm" c="dimmed">
              {series.label}
            </Text>
          </Group>
        ))}
      </Group>

      <Box className={classes.chartScroll}>
        <svg
          className={classes.chart}
          viewBox={`0 0 ${chartWidth} 230`}
          role="img"
          aria-label="Số xe, danh mục và bài viết được tạo trong bảy ngày gần nhất"
        >
          {axisTicks.map((tick) => {
            const y = baseY - (tick / maxCount) * chartHeight;
            return (
              <g key={tick}>
                <line
                  x1="0"
                  x2={chartWidth - groupGap}
                  y1={y}
                  y2={y}
                  className={classes.gridLine}
                />
                <text x="0" y={y - 5} className={classes.axisLabel}>
                  {numberFormatter.format(tick)}
                </text>
              </g>
            );
          })}
          {activity.map((day, dayIndex) => {
            const groupX = dayIndex * (groupWidth + groupGap) + 30;
            const dateLabel = dateFormatter.format(
              new Date(`${day.date}T12:00:00+07:00`),
            );
            return (
              <g key={day.date}>
                {chartSeries.map((series, seriesIndex) => {
                  const count = day[series.key];
                  const height = (count / maxCount) * chartHeight;
                  const x = groupX + seriesIndex * (barWidth + 5);
                  return (
                    <rect
                      key={series.key}
                      x={x}
                      y={baseY - height}
                      width={barWidth}
                      height={height}
                      rx="4"
                      fill={series.color}
                      className={classes.bar}
                    >
                      <title>{`${dateLabel}: ${series.label} ${numberFormatter.format(count)}`}</title>
                    </rect>
                  );
                })}
                <text
                  x={groupX + 26}
                  y="218"
                  textAnchor="middle"
                  className={classes.dayLabel}
                >
                  {dateLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </Box>

      {!hasActivity && (
        <Text size="sm" c="dimmed" ta="center">
          Chưa có nội dung mới được tạo trong 7 ngày qua.
        </Text>
      )}
    </Stack>
  );
}
