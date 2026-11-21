"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./public-scroll-progress.module.css";

const MINIMUM_SCROLL_DISTANCE = 480;

export function PublicScrollProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [isLongPage, setIsLongPage] = useState(false);

  useEffect(() => {
    let animationFrame = 0;

    const updateProgress = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(() => {
        const { scrollHeight, clientHeight, scrollTop } =
          document.documentElement;
        const scrollDistance = scrollHeight - clientHeight;

        setIsLongPage(scrollDistance > MINIMUM_SCROLL_DISTANCE);
        setProgress(
          scrollDistance > 0
            ? Math.min(1, Math.max(0, scrollTop / scrollDistance))
            : 0,
        );
      });
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    const resizeObserver = new ResizeObserver(updateProgress);
    resizeObserver.observe(document.documentElement);
    if (document.body) resizeObserver.observe(document.body);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      resizeObserver.disconnect();
    };
  }, [pathname]);

  if (!isLongPage) return null;

  return (
    <div
      aria-label="Tiến độ đọc trang"
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(progress * 100)}
      className={styles.track}
      role="progressbar"
    >
      <span
        className={styles.fill}
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
