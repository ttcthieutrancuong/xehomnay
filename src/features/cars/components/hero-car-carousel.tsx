"use client";

import { getCarImageDeliveryUrl } from "@/features/cars/image-url";
import type { PublicCar } from "@/features/cars/types/public-car";
import { ActionIcon, Badge, Box, Group, Text, Title } from "@mantine/core";
import {
  IconArrowRight,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./hero-car-carousel.module.css";

type HeroCarCarouselProps = Readonly<{
  cars: PublicCar[];
  fallbackImage: string;
}>;

function wrapIndex(index: number, length: number) {
  return (index + length) % length;
}

export function HeroCarCarousel({ cars, fallbackImage }: HeroCarCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (cars.length === 0) return null;

  const visibleSlides =
    cars.length > 1
      ? [
          {
            car: cars[wrapIndex(activeIndex - 1, cars.length)],
            position: "previous",
          },
          { car: cars[activeIndex], position: "active" },
          {
            car: cars[wrapIndex(activeIndex + 1, cars.length)],
            position: "next",
          },
        ]
      : [{ car: cars[0], position: "active" }];

  function moveBy(direction: -1 | 1) {
    setActiveIndex((current) => wrapIndex(current + direction, cars.length));
  }

  return (
    <Box
      className={styles.carousel}
      role="region"
      aria-label="Một số mẫu xe đang có"
      aria-roledescription="carousel"
    >
      <Box className={styles.stage}>
        {visibleSlides.map(({ car, position }) => {
          const primaryImage =
            car.images.find((image) => image.isPrimary) ?? car.images[0];
          const carName = car.brand + " " + car.model;
          const imageUrl = primaryImage
            ? getCarImageDeliveryUrl(primaryImage.url, 960)
            : fallbackImage;

          return (
            <Box
              component="article"
              key={position}
              className={styles.slide}
              data-position={position}
              aria-hidden={position !== "active"}
            >
              <Image
                src={imageUrl}
                alt={
                  position === "active" ? primaryImage?.altText || carName : ""
                }
                fill
                priority={position === "active"}
                sizes="(max-width: 48em) 70vw, 40vw"
                className={styles.image}
              />
              {position === "active" && (
                <>
                  <Box className={styles.shade} aria-hidden="true" />
                  <Box className={styles.details}>
                    <Group gap="xs">
                      <Badge color="blue" variant="filled" radius="xl">
                        {car.seatCount} chỗ
                      </Badge>
                      {car.isFeatured && (
                        <Badge color="white" variant="light" radius="xl">
                          Nổi bật
                        </Badge>
                      )}
                    </Group>
                    <Group justify="space-between" align="flex-end" gap="sm">
                      <Box style={{ minWidth: 0 }}>
                        <Text size="sm" c="gray.1">
                          {car.modelYear} · Xem mẫu xe
                        </Text>
                        <Title order={2} size="h3" c="white" lineClamp={1}>
                          {carName}
                        </Title>
                      </Box>
                      <ActionIcon
                        component={Link}
                        href={"/xe/" + car.id}
                        size={46}
                        radius="xl"
                        color="blue"
                        variant="filled"
                        aria-label={"Xem chi tiết " + carName}
                      >
                        <IconArrowRight size={21} />
                      </ActionIcon>
                    </Group>
                  </Box>
                </>
              )}
            </Box>
          );
        })}
      </Box>

      {cars.length > 1 && (
        <Group className={styles.controls}>
          <ActionIcon
            className={styles.arrow}
            variant="default"
            size={42}
            radius="xl"
            aria-label="Xe trước"
            onClick={() => moveBy(-1)}
          >
            <IconChevronLeft size={19} />
          </ActionIcon>
          <Text
            className={styles.counter}
            size="sm"
            fw={700}
            aria-live="polite"
          >
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(cars.length).padStart(2, "0")}
          </Text>
          <ActionIcon
            className={styles.arrow}
            variant="default"
            size={42}
            radius="xl"
            aria-label="Xe tiếp theo"
            onClick={() => moveBy(1)}
          >
            <IconChevronRight size={19} />
          </ActionIcon>
        </Group>
      )}
    </Box>
  );
}
