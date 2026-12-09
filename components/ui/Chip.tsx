import React from "react";
import { X } from "lucide-react";

export interface ChipProps {
  children: React.ReactNode;
  variant?: "neutral" | "active" | "accent" | "positive" | "danger";
  size?: "sm" | "md";
  dot?: boolean;
  onRemove?: () => void;
  removeLabel?: string; // names what is removed, e.g. "Remove country filter: US"
  className?: string;
}

export function Chip({
  children,
  variant = "neutral",
  size = "md",
  dot = false,
  onRemove,
  removeLabel = "Remove",
  className = "",
}: ChipProps) {
  let styleClasses = "bg-raised border border-border text-white";
  let dotColor = "bg-muted";

  if (variant === "active") {
    styleClasses = "bg-raised border border-border-hover text-white";
    dotColor = "bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]";
  } else if (variant === "accent") {
    styleClasses = "bg-accent-deep/50 border-accent/40 text-accent-bright";
    dotColor = "bg-accent";
  } else if (variant === "positive") {
    styleClasses = "bg-positive/15 border-positive/30 text-positive";
    dotColor = "bg-positive";
  } else if (variant === "danger") {
    styleClasses = "bg-danger/15 border-danger/30 text-danger";
    dotColor = "bg-danger";
  }

  const padClass = size === "sm" ? "px-2 py-0.5 text-[0.6875rem]" : "px-3 py-1 text-[0.75rem]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-mono font-medium whitespace-nowrap select-none ${styleClasses} ${padClass} ${className}`}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor} shrink-0`} aria-hidden="true" />
      )}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="-my-1 -mr-2 w-6 h-6 inline-flex items-center justify-center rounded-full cursor-pointer opacity-70 hover:opacity-100 hover:text-white outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-white transition-opacity"
          aria-label={removeLabel}
        >
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
