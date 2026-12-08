"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { GlobeMarker } from "@/components/viz/GlobeLive";

const GlobeLive = dynamic(
  () => import("@/components/viz/GlobeLive").then((m) => m.GlobeLive),
  {
    ssr: false,
    loading: () => (
      <div className="w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] rounded-full border border-border/60 bg-raised/50 animate-pulse mx-auto" />
    ),
  }
);

/**
 * Spidy v3 Landing Hero Globe:
 * Static-seeded 3D globe rendered in a 32px-radius frame with .sheen.
 * Markers come from the server page so the full demo dataset stays out of the client bundle.
 */
export function HeroGlobe({ markers }: { markers: GlobeMarker[] }) {
  return (
    <div className="relative w-full max-w-[440px] aspect-square mx-auto flex flex-col justify-between rounded-4xl bg-surface border border-border p-6 sm:p-7 sheen overflow-hidden shadow-[0_0_24px_rgba(255,255,255,0.25)]">
      <GlobeLive markers={markers} embedded />
    </div>
  );
}
