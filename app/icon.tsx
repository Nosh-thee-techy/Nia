import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 999,
          background: "#F7D774",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 22,
            height: 12,
            borderTopLeftRadius: 999,
            borderTopRightRadius: 999,
            background: "#4B103F",
          }}
        />
      </div>
    ),
    size,
  );
}
