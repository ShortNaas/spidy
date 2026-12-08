import React from "react";
import type { Metadata } from "next";
import { Wordmark } from "@/components/ui/Wordmark";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found · Spidy",
};

/**
 * Shown for unknown URLs and every notFound() call, including dashboard sites
 * the account does not own. Copy stays generic so it never confirms a site exists.
 */
export default function NotFound() {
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
          Page not found.{" "}
          <span className="text-muted font-normal">Nothing is tracked at this address.</span>
        </h1>

        <p className="mt-4 text-[14px] leading-relaxed text-muted max-w-[34ch]">
          The link may be mistyped or out of date, or the page was removed.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" href="/dashboard">
            Go to dashboard
          </Button>
          <Button variant="secondary" href="/">
            Home
          </Button>
        </div>
      </div>
    </main>
  );
}
