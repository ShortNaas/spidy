import React from "react";
import { Wordmark } from "@/components/ui/Wordmark";

export interface StatusScreenProps {
  title: string; // white half of the two-tone headline
  aside: string; // muted half
  children: React.ReactNode; // supporting copy
  actions: React.ReactNode;
}

/**
 * Full-page shell for 404 and error states: auth-page backdrop (dot grid, beam),
 * wordmark, two-tone headline, short copy, and recovery actions.
 */
export function StatusScreen({ title, aside, children, actions }: StatusScreenProps) {
  return (
    <main className="min-h-screen bg-canvas text-text flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans selection:bg-accent/20 selection:text-white">
      <div className="absolute inset-0 dotgrid opacity-60 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[380px] beam pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[440px] flex flex-col items-center text-center">
        <Wordmark href="/" className="text-[22px]" />

        <h1 className="mt-12 font-semibold text-[32px] sm:text-[36px] leading-[1.15] tracking-[-0.02em] text-white text-balance">
          {title} <span className="text-muted font-normal">{aside}</span>
        </h1>

        <div className="mt-4 text-[14px] leading-relaxed text-muted max-w-[34ch]">{children}</div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>
      </div>
    </main>
  );
}
