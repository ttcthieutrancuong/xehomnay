import {
  Badge,
  Box,
  Button,
  Card,
  Group,
  Image,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { IconArrowRight, IconCar } from "@tabler/icons-react";
import Link from "next/link";
import {
  formatCarName,
  getCarFuelLabel,
  getCarTransmissionLabel,
} from "../constants";
import { getCarImageDeliveryUrl } from "../image-url";
import type { PublicCar } from "../types/public-car";

const dailyPriceFormatter = new Intl.NumberFormat("vi-VN");

export function PublicCarCard({ car }: Readonly<{ car: PublicCar }>) {
  const carName = formatCarName(car);
  const primaryImage =
    car.images.find((image) => image.isPrimary) ?? car.images[0];

  return (
    <Card
      component="article"
      withBorder
      radius="lg"
      padding={0}
      shadow="xs"
      h="100%"
      className="interactive-card"
    >
      <Link
        href={`/xe/${car.id}`}
        aria-label={`Xem chi tiết ${carName}`}
        style={{ display: "block", color: "inherit", textDecoration: "none" }}
      >
        <Box pos="relative" h={220} bg="gray.1" style={{ overflow: "hidden" }}>
          {primaryImage ? (
            <Image
              src={getCarImageDeliveryUrl(primaryImage.url, 720)}
              alt={primaryImage.altText || `Ảnh ${carName}`}
              w="100%"
              h="100%"
              fit="cover"
            />
          ) : (
            <Stack h="100%" align="center" justify="center" gap="xs" c="dimmed">
              <ThemeIcon size={54} radius="xl" variant="light">
                <IconCar size={28} />
              </ThemeIcon>
              <Text size="xs">Chưa có hình ảnh</Text>
            </Stack>
          )}
          {car.isFeatured && (
            <Badge
              pos="absolute"
              top={14}
              left={14}
              color="blue"
              variant="white"
            >
              Nổi bật
            </Badge>
          )}
        </Box>
      </Link>

      <Stack gap="md" p="lg" style={{ flex: 1 }}>
        <Group gap="xs">
          <Badge color="gray" variant="light" tt="none">
            {car.seatCount} chỗ
          </Badge>
          <Badge color="gray" variant="light" tt="none">
            {car.modelYear}
          </Badge>
        </Group>

        <Box>
          <Title order={3} size="h4" c="blue.9" lineClamp={1}>
            <Link
              href={`/xe/${car.id}`}
              style={{ color: "inherit", textDecoration: "none" }}
            >
              {carName}
            </Link>
          </Title>
          <Text size="sm" c="dimmed" mt={6}>
            {getCarFuelLabel(car.fuelType)} ·{" "}
            {getCarTransmissionLabel(car.transmission)}
          </Text>
        </Box>

        {car.description ? (
          <Text size="sm" c="dimmed" lh={1.65} lineClamp={3} mih={69}>
            {car.description}
          </Text>
        ) : (
          <Text size="sm" c="dimmed" lh={1.65} mih={69}>
            Liên hệ để trao đổi lịch trình và phương án thuê.
          </Text>
        )}

        <Group gap={6} wrap="wrap">
          {car.categories.slice(0, 2).map((category) => (
            <Badge key={category.id} color="blue" variant="light" tt="none">
              {category.name}
            </Badge>
          ))}
          {car.categories.length > 2 && (
            <Badge color="gray" variant="light">
              +{car.categories.length - 2}
            </Badge>
          )}
        </Group>

        <Box
          mt="auto"
          pt="sm"
          style={{ borderTop: "1px solid var(--mantine-color-gray-2)" }}
        >
          <Stack gap="sm">
            <Stack gap={2}>
              <Text size="xs" c="dimmed">
                Giá thuê tham khảo
              </Text>
              <Text fw={700} c="blue.9">
                {car.dailyPrice === null
                  ? "Liên hệ báo giá"
                  : `${dailyPriceFormatter.format(car.dailyPrice)} ₫ / ngày`}
              </Text>
            </Stack>
            <Link
              href={`/xe/${car.id}`}
              style={{ display: "block", textDecoration: "none" }}
            >
              <Button
                fullWidth
                rightSection={<IconArrowRight size={16} />}
                aria-label={`Xem chi tiết ${carName}`}
              >
                Xem chi tiết
              </Button>
            </Link>
          </Stack>
        </Box>
      </Stack>
    </Card>
  );
}
