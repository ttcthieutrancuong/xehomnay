"use client";

import { getCarImageDeliveryUrl } from "@/features/cars/image-url";
import type { PublicCar } from "@/features/cars/types/public-car";
import {
  Box,
  Group,
  Image,
  Skeleton,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { IconCar } from "@tabler/icons-react";
import { useState } from "react";

type PublicCarGalleryProps = Readonly<{
  carName: string;
  images: PublicCar["images"];
}>;

export function PublicCarGallery({ carName, images }: PublicCarGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const orderedImages = [...images].sort(
    (first, second) => Number(second.isPrimary) - Number(first.isPrimary),
  );
  const activeImage = orderedImages[activeIndex] ?? orderedImages[0];

  function handleSelectImage(index: number) {
    setActiveIndex(index);
    setIsLoaded(false);
    setHasError(false);
  }

  if (!activeImage) {
    return (
      <Box
        h={{ base: 280, sm: 420 }}
        bg="gray.1"
        style={{ borderRadius: "var(--mantine-radius-lg)" }}
      >
        <Stack h="100%" align="center" justify="center" gap="sm" c="dimmed">
          <IconCar size={48} stroke={1.5} />
          <Text size="sm">Xe chưa có hình ảnh</Text>
        </Stack>
      </Box>
    );
  }

  return (
    <Stack gap="sm">
      <Box
        pos="relative"
        h={{ base: 280, sm: 420, lg: 500 }}
        bg="gray.1"
        style={{ overflow: "hidden", borderRadius: "var(--mantine-radius-lg)" }}
      >
        {!isLoaded && !hasError && (
          <Skeleton pos="absolute" inset={0} radius="lg" />
        )}
        {hasError ? (
          <Stack h="100%" align="center" justify="center" gap="sm" c="dimmed">
            <IconCar size={48} stroke={1.5} />
            <Text size="sm">Không thể tải hình ảnh</Text>
          </Stack>
        ) : (
          <Image
            key={activeImage.id}
            src={getCarImageDeliveryUrl(activeImage.url, 1440)}
            alt={activeImage.altText || `Ảnh ${carName}`}
            w="100%"
            h="100%"
            fit="cover"
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            style={{
              opacity: isLoaded ? 1 : 0,
              transition: "opacity 160ms ease",
            }}
          />
        )}
        {images.length > 1 && (
          <Text
            pos="absolute"
            right={14}
            bottom={14}
            c="white"
            size="xs"
            fw={700}
            px="sm"
            py={6}
            style={{
              background: "rgb(8 43 85 / 72%)",
              borderRadius: 999,
            }}
          >
            {activeIndex + 1} / {images.length}
          </Text>
        )}
      </Box>

      {orderedImages.length > 1 && (
        <Group
          gap="xs"
          wrap="nowrap"
          role="group"
          aria-label="Ảnh xe"
          style={{ overflowX: "auto", padding: 2 }}
        >
          {orderedImages.map((image, index) => (
            <UnstyledButton
              key={image.id}
              onClick={() => handleSelectImage(index)}
              aria-label={`Xem ảnh ${index + 1} của ${carName}`}
              aria-pressed={activeIndex === index}
              style={{
                flex: "0 0 auto",
                width: 84,
                height: 64,
                overflow: "hidden",
                borderRadius: "var(--mantine-radius-sm)",
                border:
                  activeIndex === index
                    ? "2px solid var(--mantine-color-blue-6)"
                    : "2px solid var(--site-border)",
                transition: "border-color 180ms var(--site-ease-out)",
              }}
            >
              <Image
                src={getCarImageDeliveryUrl(image.url, 180)}
                alt={image.altText || `Ảnh ${carName} ${index + 1}`}
                w="100%"
                h="100%"
                fit="cover"
              />
            </UnstyledButton>
          ))}
        </Group>
      )}
    </Stack>
  );
}
