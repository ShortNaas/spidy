"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { StatusScreen } from "@/components/ui/StatusScreen";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Catches failures in any route or nested layout, e.g. the dashboard layout's
 * server-side Neon queries. Retry refreshes server data, not just the client render.
 */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const router = useRouter();
  const [retrying, startRetry] = useTransition();

  return (
    <StatusScreen
      title="Something went wrong."
      aside="This page didn't load."
      actions={
        <>
          <Button
            variant="primary"
            disabled={retrying}
            onClick={() =>
              startRetry(() => {
                router.refresh();
                reset();
              })
            }
          >
            {retrying ? "Retrying…" : "Try again"}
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
  );
}
