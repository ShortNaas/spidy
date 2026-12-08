import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Same mark as app/icon.svg (32-unit grid) scaled to 180px; iOS rounds the corners itself.
const UNIT = 180 / 32;

export default function AppleIcon() {
  const dotRadius = 6.25 * UNIT;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#050505", position: "relative" }}>
        {/* Silk thread */}
        <div
          style={{
            position: "absolute",
            left: 16 * UNIT - 1.25 * UNIT,
            top: 0,
            width: 2.5 * UNIT,
            height: 15 * UNIT,
            background: "#ffffff",
          }}
        />
        {/* Ember drop */}
        <div
          style={{
            position: "absolute",
            left: 16 * UNIT - dotRadius,
            top: 19.25 * UNIT - dotRadius,
            width: dotRadius * 2,
            height: dotRadius * 2,
            borderRadius: dotRadius,
            background: "#fb5c34",
          }}
        />
      </div>
    ),
    size
  );
}
