"use client";

import {
  ActionIcon,
  Button,
  Divider,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconBlockquote,
  IconBold,
  IconH2,
  IconH3,
  IconItalic,
  IconLink,
  IconList,
  IconListNumbers,
  IconUnlink,
} from "@tabler/icons-react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useState } from "react";
import styles from "./article-rich-text-editor.module.css";

type ArticleRichTextEditorProps = Readonly<{
  value: Record<string, unknown>;
  onChange: (value: Record<string, unknown>) => void;
  error?: string;
  disabled?: boolean;
}>;

function isAllowedLinkUrl(value: string) {
  if (!URL.canParse(value)) return false;
  return ["https:", "http:", "mailto:", "tel:"].includes(
    new URL(value).protocol,
  );
}

export function ArticleRichTextEditor({
  value,
  onChange,
  error,
  disabled = false,
}: ArticleRichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    editable: !disabled,
    editorProps: {
      attributes: {
        class: "article-editor-content",
        "aria-label": "Nội dung bài viết",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getJSON() as Record<string, unknown>);
    },
  });
  const [linkOpened, linkModal] = useDisclosure(false);
  const [linkUrl, setLinkUrl] = useState("");

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);

  function applyLink() {
    if (!editor || !isAllowedLinkUrl(linkUrl)) return;
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: linkUrl })
      .run();
    setLinkUrl("");
    linkModal.close();
  }

  if (!editor) return null;

  const controls = [
    {
      label: "In đậm",
      icon: IconBold,
      active: editor.isActive("bold"),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "In nghiêng",
      icon: IconItalic,
      active: editor.isActive("italic"),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Tiêu đề 2",
      icon: IconH2,
      active: editor.isActive("heading", { level: 2 }),
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: "Tiêu đề 3",
      icon: IconH3,
      active: editor.isActive("heading", { level: 3 }),
      run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      label: "Danh sách",
      icon: IconList,
      active: editor.isActive("bulletList"),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Danh sách số",
      icon: IconListNumbers,
      active: editor.isActive("orderedList"),
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "Trích dẫn",
      icon: IconBlockquote,
      active: editor.isActive("blockquote"),
      run: () => editor.chain().focus().toggleBlockquote().run(),
    },
  ];

  return (
    <Stack gap={0}>
      <Group
        gap={4}
        p="xs"
        wrap="wrap"
        style={{
          border: "1px solid var(--mantine-color-gray-4)",
          borderBottom: 0,
          borderRadius: "var(--mantine-radius-md) var(--mantine-radius-md) 0 0",
          background: "var(--mantine-color-gray-0)",
        }}
      >
        {controls.map(({ label, icon: Icon, active, run }) => (
          <Tooltip label={label} key={label} withArrow>
            <ActionIcon
              type="button"
              variant={active ? "light" : "subtle"}
              color={active ? "blue" : "gray"}
              aria-label={label}
              onClick={run}
              disabled={disabled}
            >
              <Icon size={18} />
            </ActionIcon>
          </Tooltip>
        ))}
        <Divider orientation="vertical" mx={4} />
        <Tooltip label="Chèn liên kết" withArrow>
          <ActionIcon
            type="button"
            variant={editor.isActive("link") ? "light" : "subtle"}
            color={editor.isActive("link") ? "blue" : "gray"}
            aria-label="Chèn liên kết"
            onClick={() => linkModal.open()}
            disabled={disabled}
          >
            <IconLink size={18} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="Gỡ liên kết" withArrow>
          <ActionIcon
            type="button"
            variant="subtle"
            color="gray"
            aria-label="Gỡ liên kết"
            onClick={() => editor.chain().focus().unsetLink().run()}
            disabled={disabled || !editor.isActive("link")}
          >
            <IconUnlink size={18} />
          </ActionIcon>
        </Tooltip>
      </Group>
      <div
        className={styles.editor}
        style={{
          border: `1px solid ${error ? "var(--mantine-color-error)" : "var(--mantine-color-gray-4)"}`,
          borderRadius: "0 0 var(--mantine-radius-md) var(--mantine-radius-md)",
          background: disabled ? "var(--mantine-color-gray-0)" : "white",
          opacity: disabled ? 0.78 : 1,
        }}
      >
        <EditorContent editor={editor} />
      </div>
      <Group justify="space-between" mt={6} wrap="wrap">
        <Text size="xs" c={error ? "red" : "dimmed"}>
          {error ?? "Có thể dùng tiêu đề, danh sách, trích dẫn và liên kết."}
        </Text>
        <Text size="xs" c="dimmed">
          {editor.getText().trim().length.toLocaleString("vi-VN")} ký tự
        </Text>
      </Group>
      <Modal
        opened={linkOpened}
        onClose={linkModal.close}
        title="Thêm liên kết"
        centered
        radius="lg"
      >
        <Stack>
          <TextInput
            label="Đường dẫn"
            placeholder="https://example.com"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
            }}
            error={
              linkUrl && !isAllowedLinkUrl(linkUrl)
                ? "Đường dẫn chưa hợp lệ."
                : undefined
            }
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={linkModal.close}>
              Hủy
            </Button>
            <Button
              onClick={applyLink}
              disabled={!isAllowedLinkUrl(linkUrl)}
              leftSection={<IconLink size={16} />}
            >
              Chèn liên kết
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
