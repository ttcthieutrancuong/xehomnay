import { CarTable } from "@/features/cars/components/car-table";
import { prisma } from "@/server/prisma";
import { Button, Group, Stack, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import Link from "next/link";

export const metadata = { title: "Xe" };

export default async function AdminCarsPage() {
  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" gap="md" wrap="wrap">
        <Title order={1} size="h2" c="blue.9">
          Xe
        </Title>
        <Link href="/admin/xe/tao-moi" style={{ textDecoration: "none" }}>
          <Button leftSection={<IconPlus size={17} />}>Tạo mới</Button>
        </Link>
      </Group>
      <CarTable
        categoryOptions={categories.map((category) => ({
          label: category.name,
          value: String(category.id),
        }))}
      />
    </Stack>
  );
}
