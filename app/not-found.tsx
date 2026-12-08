import React from "react";
import { Button } from "@/components/ui/Button";
import { StatusScreen } from "@/components/ui/StatusScreen";

/**
 * Shown for unknown URLs and every notFound() call, including dashboard sites
 * the account does not own. Copy stays generic so it never confirms a site exists.
 */
export default function NotFound() {
  return (
    <>
      {/* Rendered here, not via metadata, so notFound() calls inside pages get it too */}
      <title>Page not found · Spidy</title>
      <StatusScreen
        title="Page not found."
        aside="Nothing is tracked at this address."
        actions={
          <>
            <Button variant="primary" href="/dashboard">
              Go to dashboard
            </Button>
            <Button variant="secondary" href="/">
              Home
            </Button>
          </>
        }
      >
        <p>The link may be mistyped or out of date, or the page was removed.</p>
      </StatusScreen>
    </>
  );
}
