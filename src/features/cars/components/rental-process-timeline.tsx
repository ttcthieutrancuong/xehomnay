import { ScrollReveal } from "@/components/common/scroll-reveal";
import { Box, Paper, Stack, Text, Title } from "@mantine/core";
import styles from "./rental-process-timeline.module.css";

const rentalSteps = [
  {
    number: "01",
    label: "Bắt đầu",
    title: "Chia sẻ lịch trình",
    description:
      "Cho biết ngày đi, điểm đón, điểm đến và số hành khách. Bạn có thể nói thêm về hành lý hoặc nhu cầu riêng.",
  },
  {
    number: "02",
    label: "Trao đổi",
    title: "Nhận tư vấn và giá",
    description:
      "Cùng Today Travel chọn loại xe, hình thức thuê và làm rõ chi phí theo lịch trình dự kiến.",
  },
  {
    number: "03",
    label: "Xác nhận",
    title: "Thống nhất chuyến đi",
    description:
      "Kiểm tra lại xe, thời gian, điểm đón trả và điều kiện thuê trước khi xác nhận.",
  },
];

export function RentalProcessTimeline() {
  return (
    <Box>
      <ScrollReveal
        as="ol"
        className={styles.timeline}
        ariaLabel="Quy trình thuê xe"
      >
        {rentalSteps.map((step) => (
          <ScrollReveal
            as="li"
            key={step.number}
            className={styles.item}
            delay={(Number(step.number) - 1) * 120}
          >
            <Box className={styles.marker} aria-hidden="true">
              {step.number}
            </Box>
            <Paper
              withBorder
              radius="lg"
              p={{ base: "md", sm: "lg" }}
              className={styles.stepCard}
            >
              <Stack gap="sm">
                <Text className={styles.stepLabel}>{step.label}</Text>
                <Title order={3} size="h3" c="blue.9" lh={1.3}>
                  {step.title}
                </Title>
                <Text size="sm" c="dimmed" lh={1.7}>
                  {step.description}
                </Text>
              </Stack>
            </Paper>
          </ScrollReveal>
        ))}
      </ScrollReveal>
    </Box>
  );
}
