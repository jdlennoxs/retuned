export type CompassDirection =
  | "N"
  | "NE"
  | "E"
  | "SE"
  | "S"
  | "SW"
  | "W"
  | "NW";

export type DirectionDef = {
  name: CompassDirection;
  dx: number;
  dy: number;
  arrow: string;
  label: string;
};

export const DIRECTIONS: DirectionDef[] = [
  { name: "N", dx: 0, dy: -1, arrow: "↑", label: "Higher energy" },
  { name: "NE", dx: 1, dy: -1, arrow: "↗", label: "Happier + higher energy" },
  { name: "E", dx: 1, dy: 0, arrow: "→", label: "Happier" },
  { name: "SE", dx: 1, dy: 1, arrow: "↘", label: "Happier + lower energy" },
  { name: "S", dx: 0, dy: 1, arrow: "↓", label: "Lower energy" },
  { name: "SW", dx: -1, dy: 1, arrow: "↙", label: "Sadder + lower energy" },
  { name: "W", dx: -1, dy: 0, arrow: "←", label: "Sadder" },
  { name: "NW", dx: -1, dy: -1, arrow: "↖", label: "Sadder + higher energy" },
];

export type CandidatePlot<TTrack> = {
  track: TTrack;
  features?: SpotifyApi.AudioFeaturesResponse;
};

export type DirectionPick<TTrack> = {
  direction: DirectionDef;
  candidate?: CandidatePlot<TTrack>;
};

type Pair<TTrack> = {
  directionIndex: number;
  candidateIndex: number;
  candidate: CandidatePlot<TTrack>;
  cosine: number;
  magnitude: number;
};

const MIN_COSINE = Math.cos(Math.PI / 6); // 30° tolerance around each arrow

export function pickDirections<TTrack>(
  currentFeatures: SpotifyApi.AudioFeaturesResponse,
  candidates: CandidatePlot<TTrack>[],
  minDelta = 0.06
): DirectionPick<TTrack>[] {
  const pairs: Pair<TTrack>[] = [];

  candidates.forEach((candidate, candidateIndex) => {
    const features = candidate.features;
    if (
      !features ||
      !Number.isFinite(features.valence) ||
      !Number.isFinite(features.energy)
    )
      return;

    const dx = features.valence - currentFeatures.valence;
    // Screen coordinates: the cube plots energy upward (y = 1 - energy),
    // so a positive energy delta moves the marker up (negative screen dy).
    const dy = -(features.energy - currentFeatures.energy);
    const magnitude = Math.hypot(dx, dy);
    if (magnitude < minDelta) return;

    const ux = dx / magnitude;
    const uy = dy / magnitude;

    DIRECTIONS.forEach((direction, directionIndex) => {
      const length = Math.hypot(direction.dx, direction.dy);
      const vx = direction.dx / length;
      const vy = direction.dy / length;
      const cosine = ux * vx + uy * vy;
      if (cosine >= MIN_COSINE) {
        pairs.push({
          directionIndex,
          candidateIndex,
          candidate,
          cosine,
          magnitude,
        });
      }
    });
  });

  pairs.sort((a, b) => b.cosine - a.cosine || b.magnitude - a.magnitude);

  const usedDirections = new Set<number>();
  const usedCandidates = new Set<number>();
  const assigned = new Map<number, CandidatePlot<TTrack>>();

  for (const pair of pairs) {
    if (
      usedDirections.has(pair.directionIndex) ||
      usedCandidates.has(pair.candidateIndex)
    )
      continue;
    usedDirections.add(pair.directionIndex);
    usedCandidates.add(pair.candidateIndex);
    assigned.set(pair.directionIndex, pair.candidate);
    if (usedDirections.size === DIRECTIONS.length) break;
  }

  return DIRECTIONS.map((direction, index) => ({
    direction,
    candidate: assigned.get(index),
  }));
}
