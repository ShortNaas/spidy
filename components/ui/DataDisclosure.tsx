import React from "react";
import { ChevronRight } from "lucide-react";

export interface DataDisclosureProps {
  label: string; // names the chart, e.g. "Journey flows"
  children: React.ReactNode;
}

/**
 * Collapsed "View data" table under a chart, so values that the chart only
 * shows on hover are reachable by keyboard, touch, and screen readers.
 */
export function DataDisclosure({ label, children }: DataDisclosureProps) {
  return (
    <details className="group/data mt-4 border-t border-border pt-3">
      <summary className="inline-flex items-center gap-1.5 cursor-pointer list-none rounded-full px-2 py-1 -ml-2 text-[12px] font-sans text-muted hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-white transition-colors duration-150 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          size={14}
          className="transition-transform duration-150 group-open/data:rotate-90"
          aria-hidden="true"
        />
        View data
        <span className="sr-only">: {label}</span>
      </summary>
      <div
        className="mt-2 max-h-64 overflow-auto rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white"
        tabIndex={0}
        role="region"
        aria-label={`${label} data`}
      >
        {children}
      </div>
    </details>
  );
}
