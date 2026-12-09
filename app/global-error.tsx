"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { StatusScreen } from "@/components/ui/StatusScreen";
import { poppins, geistMono } from "./fonts";
import "./globals.css";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Last-resort boundary for failures in the root layout. It replaces the layout,
 * so it renders its own <html>, fonts, and styles.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en" className={`${poppins.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-full bg-canvas text-text font-sans antialiased flex flex-col">
        <title>Something went wrong · Spidy</title>
        <StatusScreen
          title="Something went wrong."
          aside="Spidy didn't load."
          actions={
            <>
              <Button variant="primary" onClick={() => reset()}>
                Try again
              </Button>
              <Button variant="secondary" href="/">
                Home
              </Button>
            </>
          }
        >
          <p>This is often temporary. Try again in a moment.</p>
          {error.digest && (
            <p className="mt-3 font-mono text-[0.75rem] tabular-nums">Reference {error.digest}</p>
          )}
        </StatusScreen>
      </body>
    </html>
  );
}
