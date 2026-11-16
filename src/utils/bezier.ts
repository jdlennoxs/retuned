export type Point = { x: number; y: number };

/** Smooth SVG path through points (Catmull-Rom → cubic Bézier). */
export function smoothPath(points: Point[]): string {
  const first = points[0];
  if (!first) return "";

  if (points.length === 2) {
    const second = points[1];
    if (!second) return "";
    return `M ${first.x} ${first.y} L ${second.x} ${second.y}`;
  }

  let d = `M ${first.x} ${first.y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)] ?? first;
    const p1 = points[i] ?? first;
    const p2 = points[i + 1] ?? first;
    const p3 = points[Math.min(i + 2, points.length - 1)] ?? first;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export type CurveSegment = { path: string; width: number };

function turnAngleDeg(a: Point, b: Point, c: Point): number {
  const v1x = b.x - a.x;
  const v1y = b.y - a.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const l1 = Math.hypot(v1x, v1y);
  const l2 = Math.hypot(v2x, v2y);
  if (l1 < 1e-6 || l2 < 1e-6) return 0;
  const cos = Math.min(1, Math.max(-1, (v1x * v2x + v1y * v2y) / (l1 * l2)));
  return (Math.acos(cos) * 180) / Math.PI;
}

/** Per-segment smooth paths with width driven by turn angle (sharper = thicker). */
export function smoothSegments(
  points: Point[],
  minWidth = 2.25,
  maxWidth = 7.5
): CurveSegment[] {
  if (points.length < 2) return [];

  const turns = points.map((_, i) => {
    if (i === 0) return 0;
    const prev = points[i - 1];
    const here = points[i];
    const next = points[i + 1];
    if (!prev || !here || !next) return 0;
    return turnAngleDeg(prev, here, next);
  });
  turns[turns.length - 1] = turns[Math.max(turns.length - 2, 0)] ?? 0;

  const segments: CurveSegment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    if (!p0 || !p1 || !p2 || !p3) continue;
    let d = `M ${p1.x} ${p1.y}`;
    if (points.length === 2) {
      d += ` L ${p2.x} ${p2.y}`;
    } else {
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
    }
    const turn = turns[Math.min(i + 1, turns.length - 1)] ?? 0;
    segments.push({
      path: d,
      width: minWidth + ((maxWidth - minWidth) * turn) / 180,
    });
  }
  return segments;
}
