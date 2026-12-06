import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Axial icon on Axial Black. Values mirror --axial-black / --axial-bone (ImageResponse can't read CSS vars).
const BLACK = "#0A0A0B";
const BONE = "#F4F2EC";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: BLACK,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 78,
          top: 30,
          width: 24,
          height: 120,
          background: BONE,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 78,
          width: 120,
          height: 24,
          background: BONE,
        }}
      />
    </div>,
    size
  );
}
