"use client";

import { PublicSectionHeading } from "@/components/common/public-section-heading";
import { getCarImageDeliveryUrl } from "@/features/cars/image-url";
import type { PublicCar } from "@/features/cars/types/public-car";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Container,
  Group,
  Image,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconArrowRight,
  IconCar,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const dailyPriceFormatter = new Intl.NumberFormat("vi-VN");
const fuelTypeLabels: Record<PublicCar["fuelType"], string> = {
  GASOLINE: "Xăng",
  DIESEL: "Dầu diesel",
  ELECTRIC: "Điện",
  HYBRID: "Hybrid",
  OTHER: "Nhiên liệu khác",
};
const transmissionLabels: Record<PublicCar["transmission"], string> = {
  AUTOMATIC: "Số tự động",
  MANUAL: "Số sàn",
  OTHER: "Khác",
};

type FeaturedCarsSliderProps = Readonly<{
  sectionPadding?: { base: number; md: number };
  cars: PublicCar[];
}>;

export function FeaturedCarsSlider({
  sectionPadding = { base: 56, md: 88 },
  cars,
}: FeaturedCarsSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const updateActiveSlide = () => {
      const slides = Array.from(slider.children) as HTMLElement[];
      const nextIndex = slides.reduce((closestIndex, slide, index) => {
        const closestSlide = slides[closestIndex];
        if (!closestSlide) return index;

        const currentDistance = Math.abs(
          slide.getBoundingClientRect().left -
            slider.getBoundingClientRect().left,
        );
        const closestDistance = Math.abs(
          closestSlide.getBoundingClientRect().left -
            slider.getBoundingClientRect().left,
        );

        return currentDistance < closestDistance ? index : closestIndex;
      }, 0);

      setActiveIndex(nextIndex);
    };

    slider.addEventListener("scroll", updateActiveSlide, { passive: true });
    return () => slider.removeEventListener("scroll", updateActiveSlide);
  }, []);

  if (cars.length === 0) return null;

  const moveToSlide = (index: number) => {
    const slider = sliderRef.current;
    const slide = slider?.children[index] as HTMLElement | undefined;
    if (!slider || !slide) return;

    slider.scrollTo({
      left:
        slider.scrollLeft +
        slide.getBoundingClientRect().left -
        slider.getBoundingClientRect().left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  const moveBy = (direction: -1 | 1) => {
    moveToSlide(
      Math.min(cars.length - 1, Math.max(0, activeIndex + direction)),
    );
  };

  return (
    <Box
      component="section"
      id="xe-noi-bat"
      py={sectionPadding}
      style={{
        background:
          "radial-gradient(ellipse at 92% 8%, rgb(213 233 255 / 78%), transparent 34%), linear-gradient(180deg, #f4f8fc, #ffffff)",
      }}
    >
      <Container size="xl" px={{ base: "md", sm: "xl" }}>
        <Group justify="space-between" align="flex-end" gap="lg" mb="xl">
          <PublicSectionHeading
            eyebrow="Xe nổi bật"
            title="Tham khảo xe đang hiển thị."
            description="Xem hình ảnh, số chỗ và giá tham khảo. Liên hệ để xác nhận xe còn phù hợp với ngày đi của bạn."
          />
          <Text size="sm" c="dimmed" fw={600} visibleFrom="sm">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(cars.length).padStart(2, "0")}
          </Text>
        </Group>

        <Box
          ref={sliderRef}
          className="featured-car-slider-track"
          role="region"
          aria-label="Danh sách xe nổi bật"
          tabIndex={0}
          style={{
            display: "flex",
            gap: 16,
            overflowX: "auto",
            overscrollBehaviorInline: "contain",
            scrollSnapType: "x mandatory",
            scrollBehavior: "smooth",
          }}
        >
          {cars.map((car, index) => {
            const carName = `${car.brand} ${car.model}`;
            const primaryImage =
              car.images.find((image) => image.isPrimary) ?? car.images[0];
            const serviceCategory = car.categories[0];
            const serviceHref = serviceCategory
              ? `/dich-vu/${serviceCategory.id}`
              : "/lien-he";

            return (
              <Card
                key={car.id}
                className="featured-car-slide"
                component="article"
                aria-label={`${index + 1} trên ${cars.length}: ${carName}`}
                padding={0}
                radius="xl"
                withBorder
                shadow="none"
                style={{
                  flex: "0 0 100%",
                  overflow: "hidden",
                  scrollSnapAlign: "start",
                  borderColor: "var(--site-border)",
                }}
              >
                <SimpleGrid cols={{ base: 1, md: 2 }} spacing={0}>
                  <Box
                    pos="relative"
                    h={{ base: 250, sm: 320, md: 420 }}
                    bg="gray.1"
                    style={{ overflow: "hidden" }}
                  >
                    {primaryImage ? (
                      <Image
                        src={getCarImageDeliveryUrl(primaryImage.url, 960)}
                        alt={primaryImage.altText || `Ảnh ${carName}`}
                        h="100%"
                        w="100%"
                        fit="cover"
                      />
                    ) : (
                      <Stack
                        h="100%"
                        align="center"
                        justify="center"
                        gap="sm"
                        c="dimmed"
                      >
                        <ThemeIcon size={64} radius="xl" variant="light">
                          <IconCar size={34} />
                        </ThemeIcon>
                        <Text size="sm">Chưa có hình ảnh</Text>
                      </Stack>
                    )}
                    {serviceCategory && (
                      <Badge
                        pos="absolute"
                        top={{ base: 14, sm: 20 }}
                        left={{ base: 14, sm: 20 }}
                        color="white"
                        variant="light"
                        radius="xl"
                        tt="none"
                      >
                        {serviceCategory.name}
                      </Badge>
                    )}
                  </Box>

                  <Stack
                    justify="space-between"
                    gap="xl"
                    p={{ base: "lg", sm: "xl", lg: 40 }}
                    mih={{ base: 300, md: 420 }}
                    style={{
                      background:
                        "radial-gradient(circle at 100% 0%, rgb(213 233 255 / 55%), transparent 38%), #ffffff",
                    }}
                  >
                    <Stack gap="md">
                      <Group justify="space-between" align="center">
                        <Badge
                          color="blue"
                          variant="light"
                          radius="xl"
                          tt="none"
                        >
                          {car.seatCount} chỗ · {car.modelYear}
                        </Badge>
                        <Text size="sm" c="dimmed" fw={600} hiddenFrom="sm">
                          {String(index + 1).padStart(2, "0")} /{" "}
                          {String(cars.length).padStart(2, "0")}
                        </Text>
                      </Group>

                      <Stack gap="xs">
                        <Title order={3} size="h2" c="blue.9" lh={1.2}>
                          {carName}
                        </Title>
                        <Text size="sm" c="dimmed">
                          {fuelTypeLabels[car.fuelType]} ·{" "}
                          {transmissionLabels[car.transmission]}
                        </Text>
                      </Stack>

                      {car.description && (
                        <Text c="dimmed" size="md" lh={1.7} lineClamp={4}>
                          {car.description}
                        </Text>
                      )}

                      {car.categories.length > 1 && (
                        <Group gap="xs">
                          {car.categories.slice(1, 4).map((category) => (
                            <Badge
                              key={category.id}
                              color="gray"
                              variant="light"
                              tt="none"
                            >
                              {category.name}
                            </Badge>
                          ))}
                        </Group>
                      )}
                    </Stack>

                    <Group justify="space-between" align="center" gap="md">
                      <Stack gap={2}>
                        <Text size="xs" c="dimmed">
                          Giá thuê tham khảo
                        </Text>
                        <Text fw={700} c="blue.9" size="lg">
                          {car.dailyPrice === null
                            ? "Liên hệ báo giá"
                            : `${dailyPriceFormatter.format(car.dailyPrice)} ₫ / ngày`}
                        </Text>
                      </Stack>
                      <Group gap="xs" wrap="wrap">
                        <Button
                          component={Link}
                          href={`/xe/${car.id}`}
                          rightSection={<IconArrowRight size={17} />}
                          size="md"
                        >
                          Chi tiết xe
                        </Button>
                        <Button
                          component={Link}
                          href={serviceHref}
                          variant="light"
                          size="md"
                        >
                          {serviceCategory ? "Xem dịch vụ" : "Liên hệ"}
                        </Button>
                      </Group>
                    </Group>
                  </Stack>
                </SimpleGrid>
              </Card>
            );
          })}
        </Box>

        {cars.length > 1 && (
          <Group justify="space-between" align="center" mt="lg" gap="md">
            <Group gap={6} role="group" aria-label="Chọn xe">
              {cars.map((car, index) => (
                <ActionIcon
                  key={car.id}
                  variant={activeIndex === index ? "filled" : "light"}
                  color="blue"
                  radius="xl"
                  size={30}
                  aria-label={`Xem ${car.brand} ${car.model}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  onClick={() => moveToSlide(index)}
                >
                  {activeIndex === index ? (
                    <Text size="xs" fw={700} c="white">
                      {index + 1}
                    </Text>
                  ) : (
                    <Box
                      component="span"
                      w={6}
                      h={6}
                      style={{
                        borderRadius: "50%",
                        background: "var(--mantine-color-blue-5)",
                      }}
                    />
                  )}
                </ActionIcon>
              ))}
            </Group>

            <Group gap="xs">
              <Text size="xs" c="dimmed" hiddenFrom="sm">
                Vuốt ngang để xem các xe
              </Text>
              <ActionIcon
                variant="default"
                size={42}
                radius="xl"
                aria-label="Xem xe trước"
                disabled={activeIndex === 0}
                onClick={() => moveBy(-1)}
              >
                <IconChevronLeft size={19} />
              </ActionIcon>
              <ActionIcon
                variant="default"
                size={42}
                radius="xl"
                aria-label="Xem xe tiếp theo"
                disabled={activeIndex === cars.length - 1}
                onClick={() => moveBy(1)}
              >
                <IconChevronRight size={19} />
              </ActionIcon>
            </Group>
          </Group>
        )}
      </Container>
    </Box>
  );
}
