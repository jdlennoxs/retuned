import { useState } from "react";
import AudioPreview from "./AudioPreview";
import { PreviewWrapper } from "./PreviewWrapper";
import { Art } from "./Art";
import type { DirectionPick } from "@/utils/directionPicker";
import { smoothSegments } from "@/utils/bezier";

const DIRECTION_ARROW_FADE =
  "@keyframes directionArrowFade { from { opacity: 0; } to { opacity: 1; } }";

type MapProps = {
  tracks: {
    track: SpotifyApi.TrackObjectFull;
    features?: SpotifyApi.AudioFeaturesResponse;
  }[];
  history?: {
    track: SpotifyApi.TrackObjectFull;
    features?: SpotifyApi.AudioFeaturesResponse;
  }[];
  directions?: DirectionPick<SpotifyApi.TrackObjectFull>[];
  onSelect?: (track: SpotifyApi.TrackObjectFull) => void;
};

type Position = { x: number; y: number };
function TrackMap({ tracks, history, directions, onSelect }: MapProps) {
  const current = tracks[0];
  const centerX = current?.features ? current.features.valence * 600 : 0;
  const centerY = current?.features ? 600 - current.features.energy * 600 : 0;
  const curvePoints = [
    ...(history ?? []),
    ...(current ? [current] : []),
  ].flatMap((plot) =>
    plot.features
      ? [
          {
            x: plot.features.valence * 600,
            y: 600 - plot.features.energy * 600,
          },
        ]
      : []
  );
  const curveSegments = smoothSegments(curvePoints);

  return (
    <div
      style={{
        position: "relative",
        width: 600,
        height: 600,
        background: "rgba(0, 0, 0, 0.1)",
        borderRadius: 20,
        margin: "36px 100px",
      }}
    >
      <style>{DIRECTION_ARROW_FADE}</style>
      {curveSegments.length > 0 && (
        <svg
          width={600}
          height={600}
          viewBox="0 0 600 600"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          {curveSegments.map((segment, i) => (
            <path
              key={i}
              d={segment.path}
              fill="none"
              stroke="rgba(255, 255, 255, 0.6)"
              strokeWidth={segment.width}
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          color: "rgba(255, 255, 255, 0.7)",
          fontSize: 12,
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            right: 0,
            borderTop: "1px dashed rgba(255, 255, 255, 0.15)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            bottom: 0,
            borderLeft: "1px dashed rgba(255, 255, 255, 0.15)",
          }}
        />
        <span
          style={{
            position: "absolute",
            top: -28,
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          Higher energy ↑
        </span>
        <span
          style={{
            position: "absolute",
            bottom: -28,
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          Lower energy ↓
        </span>
        <span
          style={{
            position: "absolute",
            left: -16,
            top: "50%",
            transform: "translate(-100%, -50%)",
          }}
        >
          ← Sadder
        </span>
        <span
          style={{
            position: "absolute",
            right: -16,
            top: "50%",
            transform: "translate(100%, -50%)",
          }}
        >
          Happier →
        </span>
      </div>
      {/* SVG background alternative (replace the CSS background when using it):
      <svg
        width={600}
        height={600}
        viewBox="0 0 600 600"
        style={{ position: "absolute", inset: 0 }}
        aria-hidden="true"
      >
        <rect width="600" height="600" rx="20" fill="rgba(0, 0, 0, 0.1)" />
      </svg>
      */}
      {current?.features && (
        <TrackWrapper
          x={current.features.valence * 600}
          y={600 - current.features.energy * 600}
          track={current.track}
        />
      )}
      {(history ?? []).map(({ track, features }) =>
        features ? (
          <TrackWrapper
            key={`history-${track.id}`}
            x={features.valence * 600}
            y={600 - features.energy * 600}
            track={track}
            history
          />
        ) : null
      )}
      {current?.features &&
        (directions ?? []).map((pick) => (
          <DirectionArrow
            key={pick.direction.name}
            pick={pick}
            centerX={centerX}
            centerY={centerY}
            onSelect={onSelect}
          />
        ))}
    </div>
  );
}

function DirectionArrow({
  pick,
  centerX,
  centerY,
  onSelect,
}: {
  pick: DirectionPick<SpotifyApi.TrackObjectFull>;
  centerX: number;
  centerY: number;
  onSelect?: (track: SpotifyApi.TrackObjectFull) => void;
}) {
  const { direction, candidate } = pick;
  const [hovered, setHovered] = useState(false);
  const length = Math.hypot(direction.dx, direction.dy);
  const radius = 112;
  const x = centerX + (direction.dx / length) * radius;
  const y = centerY + (direction.dy / length) * radius;
  const rotation = (Math.atan2(direction.dx, -direction.dy) * 180) / Math.PI;
  return (
    <button
      type="button"
      disabled={!candidate}
      onClick={
        candidate && onSelect ? () => onSelect(candidate.track) : undefined
      }
      onMouseEnter={() => candidate && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={
        candidate
          ? direction.label
          : `${direction.label} — no track in this direction yet`
      }
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 44,
        height: 44,
        transform: `translate(-50%, -50%) scale(${
          hovered && candidate ? 1.15 : 1
        })`,
        zIndex: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        border: "none",
        outline: "none",
        padding: 0,
        color: candidate
          ? "rgba(255, 255, 255, 0.95)"
          : "rgba(255, 255, 255, 0.45)",
        cursor: candidate ? "pointer" : "default",
        transition: "transform 150ms ease",
        animation: "directionArrowFade 350ms ease-out both",
      }}
    >
      {candidate?.track.preview_url && (
        <AudioPreview isPlaying={hovered} url={candidate.track.preview_url} />
      )}
      <svg
        viewBox="0 0 24 24"
        width={22}
        height={22}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{ transform: `rotate(${rotation}deg)`, display: "block" }}
      >
        <line x1="12" y1="19" x2="12" y2="5" />
        <path d="M5 12 L12 5 L19 12" />
      </svg>
    </button>
  );
}

// Define the Track component
function TrackWrapper({
  x,
  y,
  track,
  history,
}: Position & {
  track: SpotifyApi.TrackObjectFull;
  history?: boolean;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 80,
        height: 80,
        transform: `translate(-50%, -50%)`,
        transformOrigin: "center",
        zIndex: history ? 1 : 2,
        cursor: "default",
        opacity: history ? 0.35 : 0.6,
        pointerEvents: "none",
      }}
    >
      <PreviewWrapper previewUrl={track.preview_url ?? ""}>
        <Art track={track} />
      </PreviewWrapper>
    </div>
  );
}

function App({ tracks, history, directions, onSelect }: Partial<MapProps>) {
  const current = tracks?.[0];
  if (!tracks || !current?.features) {
    return <div className="m-auto text-white">Track features unavailable.</div>;
  }

  return (
    <div className="m-auto">
      <TrackMap
        tracks={tracks}
        history={history}
        directions={directions}
        onSelect={onSelect}
      />
    </div>
  );
}

export default App;
