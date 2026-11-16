import { smoothSegments, type Point } from "@/utils/bezier";

export const COVER_SIZE = 640;

export function buildCurveSvg(points: Point[], size = COVER_SIZE): string {
  const segments = smoothSegments(points);
  const paths = segments
    .map(
      (segment) =>
        `<path d="${segment.path}" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="${segment.width}" stroke-linecap="round"/>`
    )
    .join("");
  const dots = points
    .map(
      (point) =>
        `<circle cx="${point.x}" cy="${point.y}" r="7" fill="rgba(255,255,255,0.85)"/>`
    )
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 600 600">` +
    `<rect width="600" height="600" fill="#2b2440"/>` +
    `<line x1="300" y1="0" x2="300" y2="600" stroke="rgba(255,255,255,0.08)"/>` +
    `<line x1="0" y1="300" x2="600" y2="300" stroke="rgba(255,255,255,0.08)"/>` +
    paths +
    dots +
    `</svg>`
  );
}

export async function renderCurveImage(points: Point[]): Promise<string> {
  const blob = new Blob([buildCurveSvg(points)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("cover image load failed"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = COVER_SIZE;
    canvas.height = COVER_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas unavailable");
    context.drawImage(img, 0, 0, COVER_SIZE, COVER_SIZE);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function toCoverBase64(dataUrl: string): string {
  return dataUrl.split(",").pop() ?? "";
}
