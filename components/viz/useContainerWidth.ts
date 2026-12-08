"use client";

import { useEffect, useState } from "react";

/**
 * Measures an element's content width so charts can lay out at their real size
 * instead of scaling a fixed-width drawing (which shrinks text on phones).
 * Returns a callback ref and the current width (fallback until measured).
 */
export function useContainerWidth<T extends HTMLElement>(fallback: number) {
  const [element, setElement] = useState<T | null>(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next > 0) setWidth(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return [setElement, width] as const;
}
