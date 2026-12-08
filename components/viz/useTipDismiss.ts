"use client";

import { useEffect, useRef } from "react";
import type React from "react";

/** Pointer-leave handler that ignores touch, so a tapped tooltip stays pinned. */
export function unlessTouch(fn: () => void) {
  return (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") fn();
  };
}

/**
 * Closes a chart tooltip on a tap anywhere but this chart's data-tip marks, or on
 * any scroll, since the fixed-position tooltips would otherwise float at stale coordinates.
 * Returns a ref for the chart's root element.
 */
export function useTipDismiss<T extends HTMLElement>(active: boolean, clear: () => void) {
  const rootRef = useRef<T>(null);
  const clearRef = useRef(clear);

  useEffect(() => {
    clearRef.current = clear;
  });

  useEffect(() => {
    if (!active) return;
    const dismiss = () => clearRef.current();
    // A tap on one of this chart's data-tip marks retargets the tooltip; anything else closes it
    const onPointerDown = (e: PointerEvent) => {
      const mark = (e.target as Element).closest?.("[data-tip]");
      if (!mark || !rootRef.current?.contains(mark)) dismiss();
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", dismiss, { capture: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", dismiss, { capture: true });
    };
  }, [active]);

  return rootRef;
}
