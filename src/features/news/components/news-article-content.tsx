import {
  Anchor,
  Blockquote,
  Box,
  Code,
  Divider,
  List,
  Text,
  Title,
} from "@mantine/core";
import type { ReactNode } from "react";

type ContentNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: ContentNode[];
  marks?: Array<{ type?: string; attrs?: Record<string, unknown> }>;
};

function isSafeHref(href: unknown): href is string {
  if (typeof href !== "string") return false;
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  try {
    return ["https:", "http:", "mailto:", "tel:"].includes(
      new URL(href).protocol,
    );
  } catch {
    return false;
  }
}

function renderInlineText(node: ContentNode, key: string): ReactNode {
  let child: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold")
      child = <strong key={`${key}-bold`}>{child}</strong>;
    if (mark.type === "italic") child = <em key={`${key}-italic`}>{child}</em>;
    if (mark.type === "strike") child = <s key={`${key}-strike`}>{child}</s>;
    if (mark.type === "code") child = <Code key={`${key}-code`}>{child}</Code>;
    if (mark.type === "link" && isSafeHref(mark.attrs?.href)) {
      child = (
        <Anchor
          key={`${key}-link`}
          href={mark.attrs.href}
          target={mark.attrs.href.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
        >
          {child}
        </Anchor>
      );
    }
  }
  return child;
}

function renderNode(node: ContentNode, key: string): ReactNode {
  if (node.type === "text") return renderInlineText(node, key);
  const children = node.content?.map((child, index) =>
    renderNode(child, `${key}-${index}`),
  );

  switch (node.type) {
    case "paragraph":
      return (
        <Text component="p" key={key} c="gray.7" lh={1.85} mb="md">
          {children}
        </Text>
      );
    case "heading": {
      const level = Number(node.attrs?.level);
      return (
        <Title
          component={`h${level === 3 ? 3 : 2}`}
          order={level === 3 ? 3 : 2}
          key={key}
          c="blue.9"
          mt="xl"
          mb="sm"
        >
          {children}
        </Title>
      );
    }
    case "bulletList":
    case "orderedList":
      return (
        <List
          component={node.type === "orderedList" ? "ol" : "ul"}
          key={key}
          type={node.type === "orderedList" ? "ordered" : "unordered"}
          spacing="xs"
          mb="md"
          c="gray.7"
        >
          {children}
        </List>
      );
    case "listItem":
      return (
        <Box component="li" key={key} pl="xs">
          {children}
        </Box>
      );
    case "blockquote":
      return (
        <Blockquote key={key} color="blue" my="lg">
          {children}
        </Blockquote>
      );
    case "codeBlock":
      return (
        <Box
          component="pre"
          key={key}
          p="md"
          my="md"
          bg="gray.0"
          style={{
            overflowX: "auto",
            borderRadius: "var(--mantine-radius-md)",
          }}
        >
          <Code>{children}</Code>
        </Box>
      );
    case "horizontalRule":
      return <Divider key={key} my="xl" />;
    case "hardBreak":
      return <br key={key} />;
    default:
      return children;
  }
}

export function NewsArticleContent({
  content,
}: Readonly<{ content: unknown }>) {
  if (
    !content ||
    typeof content !== "object" ||
    !Array.isArray((content as ContentNode).content)
  )
    return null;
  const nodes = (content as ContentNode).content ?? [];
  return (
    <Box className="news-article-content">
      {nodes.map((node, index) => renderNode(node, `article-node-${index}`))}
    </Box>
  );
}
