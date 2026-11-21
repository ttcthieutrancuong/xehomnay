"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import styles from "./scroll-reveal.module.css";

type ScrollRevealProps = Readonly<{
  as?: "div" | "li" | "ol";
  ariaLabel?: string;
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "up" | "left" | "scale" | "none";
}>;

export function ScrollReveal({
  as = "div",
  ariaLabel,
  children,
  className,
  delay = 0,
  variant = "up",
}: ScrollRevealProps) {
  const elementRef = useRef<HTMLElement>(null);
  const setElementRef = useCallback((element: HTMLElement | null) => {
    elementRef.current = element;
  }, []);
  const combinedClassName = [styles.reveal, className]
    .filter(Boolean)
    .join(" ");
  const revealStyle = { "--reveal-delay": `${delay}ms` } as CSSProperties;

  useEffect(() => {
    const element = elementRef.current;
    if (
      !element ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    element.dataset.revealReady = "true";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.revealVisible = "true";
          observer.unobserve(element);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const attributes = {
    ref: setElementRef,
    className: combinedClassName,
    "data-variant": variant,
    "aria-label": ariaLabel,
    style: revealStyle,
  };

  if (as === "li") {
    return <li {...attributes}>{children}</li>;
  }
  if (as === "ol") {
    return <ol {...attributes}>{children}</ol>;
  }
  return <div {...attributes}>{children}</div>;
}
