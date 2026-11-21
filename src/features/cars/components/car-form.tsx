"use client";

import { CRUD_SUCCESS_MESSAGES, NETWORK_ERROR_MESSAGE } from "@/lib/constants";
import { showErrorToast, showSuccessToast } from "@/lib/notifications";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Grid,
  GridCol,
  Group,
  Image,
  Modal,
  MultiSelect,
  NumberInput,
  Paper,
  Select,
  Skeleton,
  Stack,
  Switch,
  Text,
  TextInput,
  Textarea,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconChevronDown,
  IconChevronUp,
  IconGripVertical,
  IconTrash,
} from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { carFuelTypes, carTransmissions } from "../constants";
import { getCarImageDeliveryUrl } from "../image-url";
import { carSchema } from "../schemas/car.schema";
import type { CarFormValues } from "../types/car";
import { CarImageUploader } from "./car-image-uploader";

type CarFormProps = Readonly<{
  mode: "create" | "edit";
  carId?: number;
  initialValues?: CarFormValues;
  categoryOptions: { label: string; value: string }[];
}>;

const emptyCar: CarFormValues = {
  brand: "",
  model: "",
  seatCount: 4,
  modelYear: new Date().getFullYear(),
  fuelType: "GASOLINE",
  transmission: "AUTOMATIC",
  mileageKm: null,
  dailyPrice: null,
  images: [],
  description: "",
  categoryIds: [],
  isActive: true,
  isFeatured: false,
};

const yearOptions = Array.from({ length: 51 }, (_, index) => {
  const year = new Date().getFullYear() + 1 - index;
  return { label: String(year), value: String(year) };
});

export function CarForm({
  mode,
  carId,
  initialValues,
  categoryOptions,
}: CarFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmOpened, confirmModal] = useDisclosure(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [draggedImageIndex, setDraggedImageIndex] = useState<number | null>(
    null,
  );
  const [dragOverImageIndex, setDragOverImageIndex] = useState<number | null>(
    null,
  );
  const [previewImage, setPreviewImage] = useState<
    CarFormValues["images"][number] | null
  >(null);
  const [isPreviewImageLoaded, setIsPreviewImageLoaded] = useState(false);
  const [hasPreviewImageError, setHasPreviewImageError] = useState(false);
  const pendingImagePublicIds = useRef(new Set<string>());
  const form = useForm<CarFormValues>({
    resolver: zodResolver(carSchema),
    defaultValues: initialValues ?? emptyCar,
  });
  const imageFieldArray = useFieldArray({
    control: form.control,
    name: "images",
  });
  const images = useWatch({ control: form.control, name: "images" }) ?? [];
  const isEdit = mode === "edit";

  useEffect(() => {
    function handlePageHide() {
      const publicIds = [...pendingImagePublicIds.current];
      if (publicIds.length === 0) return;
      const body = new Blob([JSON.stringify({ publicIds })], {
        type: "application/json",
      });
      navigator.sendBeacon("/api/admin/cars/images/cleanup", body);
    }

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, []);

  function handleImagesUploaded(uploadedImages: CarFormValues["images"]) {
    imageFieldArray.append(
      uploadedImages.map((image, index) => ({
        ...image,
        isPrimary: images.length === 0 && index === 0,
      })),
    );
  }

  function handleCleanupPendingImage(publicId: string | null) {
    if (!publicId || !pendingImagePublicIds.current.delete(publicId)) return;
    void fetch("/api/admin/cars/images/cleanup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicIds: [publicId] }),
    });
  }

  function handleMoveImage(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const nextImages = [...images];
    const [movedImage] = nextImages.splice(fromIndex, 1);
    nextImages.splice(toIndex, 0, movedImage);
    imageFieldArray.replace(
      nextImages.map((image, index) => ({ ...image, isPrimary: index === 0 })),
    );
  }

  function handleRemoveImage(removeIndex: number) {
    const nextImages = images
      .filter((_, index) => index !== removeIndex)
      .map((image, index) => ({
        ...image,
        isPrimary: index === 0,
      }));
    imageFieldArray.replace(nextImages);
  }

  async function submitConfirmed() {
    const parsed = carSchema.safeParse(form.getValues());
    if (!parsed.success) {
      await form.trigger();
      confirmModal.close();
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch(
        isEdit ? `/api/admin/cars/${carId}` : "/api/admin/cars",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      const result = (await response.json().catch(() => null)) as {
        message?: string;
        car?: { id: number };
      } | null;
      if (!response.ok) {
        const message = result?.message ?? "Không thể lưu thông tin xe.";
        setError(message);
        showErrorToast(message);
        confirmModal.close();
        return;
      }

      showSuccessToast(
        isEdit ? CRUD_SUCCESS_MESSAGES.update : CRUD_SUCCESS_MESSAGES.create,
      );
      pendingImagePublicIds.current.clear();
      await queryClient.invalidateQueries({ queryKey: ["admin", "cars"] });
      confirmModal.close();
      router.push(`/admin/xe/${result?.car?.id ?? carId}`);
      router.refresh();
    } catch {
      setError(NETWORK_ERROR_MESSAGE);
      showErrorToast(NETWORK_ERROR_MESSAGE);
      confirmModal.close();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Paper withBorder radius="lg" className="admin-entity-panel">
        <Stack gap="lg">
          <div>
            <Title order={2} size="h3">
              Thông tin
            </Title>
            <Text size="sm" c="dimmed" mt={4}>
              Quản lý thông tin hiển thị và giá thuê tham khảo của xe.
            </Text>
          </div>
          {error && (
            <Alert color="red" title="Không thể lưu thông tin xe">
              {error}
            </Alert>
          )}

          <Grid gap="md">
            <GridCol span={{ base: 12, sm: 6 }}>
              <TextInput
                label="Hãng xe"
                placeholder="Ví dụ: Hyundai"
                maxLength={80}
                withAsterisk
                {...form.register("brand")}
                error={form.formState.errors.brand?.message}
              />
            </GridCol>
            <GridCol span={{ base: 12, sm: 6 }}>
              <TextInput
                label="Dòng xe"
                placeholder="Ví dụ: Solati"
                maxLength={120}
                withAsterisk
                {...form.register("model")}
                error={form.formState.errors.model?.message}
              />
            </GridCol>
          </Grid>

          <Grid gap="md">
            <GridCol span={{ base: 12, sm: 6, lg: 3 }}>
              <Controller
                control={form.control}
                name="seatCount"
                render={({ field }) => (
                  <NumberInput
                    label="Số chỗ"
                    min={1}
                    max={100}
                    allowDecimal={false}
                    withAsterisk
                    value={field.value}
                    onChange={(value) => field.onChange(Number(value) || 0)}
                    error={form.formState.errors.seatCount?.message}
                  />
                )}
              />
            </GridCol>
            <GridCol span={{ base: 12, sm: 6, lg: 3 }}>
              <Controller
                control={form.control}
                name="modelYear"
                render={({ field }) => (
                  <Select
                    label="Năm sản xuất"
                    data={yearOptions}
                    value={String(field.value)}
                    onChange={(value) => field.onChange(Number(value))}
                    withAsterisk
                    error={form.formState.errors.modelYear?.message}
                  />
                )}
              />
            </GridCol>
            <GridCol span={{ base: 12, sm: 6, lg: 3 }}>
              <Controller
                control={form.control}
                name="fuelType"
                render={({ field }) => (
                  <Select
                    label="Nhiên liệu"
                    data={carFuelTypes}
                    value={field.value}
                    onChange={field.onChange}
                    withAsterisk
                    error={form.formState.errors.fuelType?.message}
                  />
                )}
              />
            </GridCol>
            <GridCol span={{ base: 12, sm: 6, lg: 3 }}>
              <Controller
                control={form.control}
                name="transmission"
                render={({ field }) => (
                  <Select
                    label="Hộp số"
                    data={carTransmissions}
                    value={field.value}
                    onChange={field.onChange}
                    withAsterisk
                    error={form.formState.errors.transmission?.message}
                  />
                )}
              />
            </GridCol>
          </Grid>

          <Grid gap="md">
            <GridCol span={{ base: 12, sm: 6 }}>
              <Controller
                control={form.control}
                name="mileageKm"
                render={({ field }) => (
                  <NumberInput
                    label="Số km đã đi"
                    placeholder="Để trống nếu chưa có"
                    min={0}
                    allowDecimal={false}
                    thousandSeparator="."
                    decimalSeparator=","
                    value={field.value ?? ""}
                    onChange={(value) =>
                      field.onChange(value === "" ? null : Number(value))
                    }
                    error={form.formState.errors.mileageKm?.message}
                  />
                )}
              />
            </GridCol>
            <GridCol span={{ base: 12, sm: 6 }}>
              <Controller
                control={form.control}
                name="dailyPrice"
                render={({ field }) => (
                  <NumberInput
                    label="Giá thuê mỗi ngày"
                    placeholder="Để trống nếu cần báo giá"
                    min={1}
                    allowDecimal={false}
                    thousandSeparator="."
                    decimalSeparator=","
                    suffix=" ₫"
                    value={field.value ?? ""}
                    onChange={(value) =>
                      field.onChange(value === "" ? null : Number(value))
                    }
                    error={form.formState.errors.dailyPrice?.message}
                  />
                )}
              />
            </GridCol>
          </Grid>

          <Controller
            control={form.control}
            name="categoryIds"
            render={({ field }) => (
              <MultiSelect
                label="Danh mục dịch vụ"
                placeholder="Chọn dịch vụ xe có thể phục vụ"
                data={categoryOptions}
                searchable
                clearable
                withAsterisk
                value={field.value.map(String)}
                onChange={(values) => field.onChange(values.map(Number))}
                error={form.formState.errors.categoryIds?.message}
              />
            )}
          />

          <Stack gap="sm">
            <Group justify="space-between" align="center">
              <Box>
                <Text fw={600} size="sm">
                  Hình ảnh
                </Text>
                <Text size="xs" c="dimmed" mt={2}>
                  Kéo thả để sắp xếp, bấm thumbnail để xem ảnh. Ảnh đầu tiên là
                  ảnh đại diện.
                </Text>
              </Box>
            </Group>
            <CarImageUploader
              remaining={Math.max(0, 20 - images.length)}
              onAssetUploaded={(publicId) =>
                pendingImagePublicIds.current.add(publicId)
              }
              onUploaded={handleImagesUploaded}
              onUploadingChange={setIsUploadingImages}
            />
            {form.formState.errors.images?.message && (
              <Text size="sm" c="red">
                {form.formState.errors.images.message}
              </Text>
            )}
            {imageFieldArray.fields.length === 0 ? (
              <Text size="sm" c="dimmed" py="sm">
                Chưa có ảnh. Bạn có thể thêm ảnh ngay hoặc bổ sung sau.
              </Text>
            ) : (
              <Stack gap="xs" mt="xs">
                {imageFieldArray.fields.map((imageField, index) => (
                  <Paper
                    key={imageField.id}
                    withBorder
                    radius="md"
                    p="xs"
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragOverImageIndex(index);
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      const draggedIndex =
                        event.dataTransfer.getData("text/plain");
                      if (draggedIndex)
                        handleMoveImage(Number(draggedIndex), index);
                      setDraggedImageIndex(null);
                      setDragOverImageIndex(null);
                    }}
                    style={{
                      borderColor:
                        dragOverImageIndex === index
                          ? "var(--mantine-color-blue-5)"
                          : undefined,
                      opacity: draggedImageIndex === index ? 0.55 : 1,
                      transition: "border-color 120ms ease, opacity 120ms ease",
                    }}
                  >
                    <Group gap="sm" wrap="wrap" align="center">
                      <Group
                        gap="xs"
                        wrap="nowrap"
                        style={{ flex: "1 1 13rem", minWidth: 0 }}
                      >
                        <Box
                          component="button"
                          type="button"
                          draggable
                          onDragStart={(event) => {
                            event.dataTransfer.effectAllowed = "move";
                            event.dataTransfer.setData(
                              "text/plain",
                              String(index),
                            );
                            setDraggedImageIndex(index);
                          }}
                          onDragEnd={() => {
                            setDraggedImageIndex(null);
                            setDragOverImageIndex(null);
                          }}
                          aria-label={`Kéo ảnh ${index + 1} để sắp xếp`}
                          title="Kéo để sắp xếp ảnh"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            border: 0,
                            background: "transparent",
                            color: "var(--mantine-color-dimmed)",
                            padding: 4,
                            cursor: "grab",
                            flexShrink: 0,
                          }}
                        >
                          <IconGripVertical size={18} />
                        </Box>
                        <UnstyledButton
                          onClick={() => {
                            const image = images[index];
                            if (!image?.url) return;
                            setIsPreviewImageLoaded(false);
                            setHasPreviewImageError(false);
                            setPreviewImage(image);
                          }}
                          aria-label={`Xem trước ảnh ${index + 1}`}
                          disabled={!images[index]?.url}
                          style={{
                            display: "block",
                            flexShrink: 0,
                            borderRadius: "var(--mantine-radius-sm)",
                            overflow: "hidden",
                          }}
                        >
                          {images[index]?.url ? (
                            <Image
                              src={getCarImageDeliveryUrl(
                                images[index].url,
                                192,
                              )}
                              alt={images[index].altText || `Ảnh ${index + 1}`}
                              w={84}
                              h={58}
                              radius="sm"
                              fit="cover"
                            />
                          ) : (
                            <Skeleton w={84} h={58} radius="sm" />
                          )}
                        </UnstyledButton>
                        <Stack gap={4} style={{ minWidth: 0 }}>
                          <Text fw={600} size="sm" lineClamp={1}>
                            {images[index]?.altText || `Ảnh ${index + 1}`}
                          </Text>
                          <Text size="xs" c="dimmed">
                            Thứ tự {index + 1}
                          </Text>
                        </Stack>
                      </Group>
                      <Group gap={4} wrap="wrap" justify="flex-end">
                        <Badge
                          color={index === 0 ? "teal" : "gray"}
                          variant="light"
                        >
                          {index === 0 ? "Ảnh đại diện" : "Thư viện"}
                        </Badge>
                        <ActionIcon
                          variant="subtle"
                          aria-label={`Chuyển ảnh ${index + 1} lên trước`}
                          disabled={index === 0}
                          onClick={() => handleMoveImage(index, index - 1)}
                        >
                          <IconChevronUp size={17} />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          aria-label={`Chuyển ảnh ${index + 1} xuống sau`}
                          disabled={index === imageFieldArray.fields.length - 1}
                          onClick={() => handleMoveImage(index, index + 1)}
                        >
                          <IconChevronDown size={17} />
                        </ActionIcon>
                        <ActionIcon
                          color="red"
                          variant="subtle"
                          aria-label={`Xóa ảnh ${index + 1}`}
                          onClick={() => {
                            handleCleanupPendingImage(
                              images[index]?.publicId ?? null,
                            );
                            handleRemoveImage(index);
                          }}
                        >
                          <IconTrash size={17} />
                        </ActionIcon>
                      </Group>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            )}
          </Stack>
          <Textarea
            label="Mô tả"
            placeholder="Thông tin giới thiệu và điểm nổi bật của xe"
            autosize
            minRows={3}
            maxRows={8}
            maxLength={3000}
            {...form.register("description")}
            error={form.formState.errors.description?.message}
          />
          <Stack gap="md">
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <Switch
                  label="Hiển thị xe"
                  description="Xe đang hiển thị có thể xuất hiện trên website."
                  checked={field.value}
                  onChange={(event) =>
                    field.onChange(event.currentTarget.checked)
                  }
                />
              )}
            />
            <Controller
              control={form.control}
              name="isFeatured"
              render={({ field }) => (
                <Switch
                  label="Xe nổi bật"
                  description="Đánh dấu xe để ưu tiên hiển thị ở khu vực nổi bật."
                  checked={field.value}
                  onChange={(event) =>
                    field.onChange(event.currentTarget.checked)
                  }
                />
              )}
            />
          </Stack>

          <Group justify="flex-end" mt="sm" wrap="wrap">
            <Button
              component={Link}
              href={isEdit && carId ? `/admin/xe/${carId}` : "/admin/xe"}
              variant="default"
            >
              Hủy
            </Button>
            <Button
              onClick={form.handleSubmit(() => {
                setError(null);
                confirmModal.open();
              })}
              loading={isSaving || isUploadingImages}
              disabled={isUploadingImages}
            >
              {isEdit ? "Cập nhật" : "Tạo mới"}
            </Button>
          </Group>
        </Stack>
      </Paper>

      <Modal
        opened={previewImage !== null}
        onClose={() => setPreviewImage(null)}
        title={previewImage?.altText || "Xem trước ảnh"}
        centered
        size="xl"
        radius="lg"
      >
        {previewImage && (
          <Box pos="relative" mih={240} h="min(70vh, 720px)">
            {!isPreviewImageLoaded && !hasPreviewImageError && (
              <Skeleton height="100%" radius="md" />
            )}
            {previewImage.url ? (
              <Image
                src={getCarImageDeliveryUrl(previewImage.url, 1600)}
                alt={previewImage.altText || "Ảnh xe"}
                fit="contain"
                h="100%"
                w="100%"
                pos="absolute"
                inset={0}
                onLoad={() => setIsPreviewImageLoaded(true)}
                onError={() => setHasPreviewImageError(true)}
                style={{
                  opacity:
                    isPreviewImageLoaded && !hasPreviewImageError ? 1 : 0,
                }}
              />
            ) : null}
            {hasPreviewImageError && (
              <Text c="dimmed" ta="center" pt="xl">
                Không thể tải ảnh xem trước.
              </Text>
            )}
          </Box>
        )}
      </Modal>

      <Modal
        opened={confirmOpened}
        onClose={() => {
          if (!isSaving) confirmModal.close();
        }}
        title={isEdit ? "Xác nhận cập nhật" : "Xác nhận tạo mới"}
        centered
        radius="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            {isEdit
              ? "Bạn có muốn cập nhật xe này không?"
              : "Bạn có muốn tạo xe mới không?"}
          </Text>
          <Group justify="flex-end" wrap="wrap">
            <Button
              variant="default"
              onClick={confirmModal.close}
              disabled={isSaving}
            >
              Quay lại
            </Button>
            <Button
              onClick={submitConfirmed}
              loading={isSaving}
              disabled={isUploadingImages}
            >
              {isEdit ? "Cập nhật" : "Tạo mới"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
