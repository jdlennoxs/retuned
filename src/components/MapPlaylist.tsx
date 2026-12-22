import { pluck } from "ramda";
import { useEffect, useState } from "react";
import posthog from "posthog-js";
import useMapperStore from "@/utils/useMapperStore";
import { trpc } from "../utils/trpc";
import { MotionWrapper } from "./MotionWrapper";
import { PreviewWrapper } from "./PreviewWrapper";
import { SpotifyLink } from "./SpotifyLink";
import { Track } from "./Track";
import { renderCurveImage, toCoverBase64 } from "../utils/curveSnapshot";

const PLAYLIST_NAME = "Re:Tuned — energy × valence journey";

const MapPlaylist = () => {
  const { chosenTracks, removeAll, setStep } = useMapperStore((state) => state);
  const [coverDataUrl, setCoverDataUrl] = useState<string | null>(null);

  const featureQueries = trpc.useQueries((query) =>
    chosenTracks.map((track) => query.spotify.getTrackFeatures(track.id))
  );

  const coverKey = chosenTracks
    .map((track, i) => {
      const features = featureQueries[i]?.data?.body as
        | SpotifyApi.AudioFeaturesResponse
        | undefined;
      return features
        ? `${track.id}:${features.valence.toFixed(3)}:${features.energy.toFixed(
            3
          )}`
        : `${track.id}:pending`;
    })
    .join("|");

  useEffect(() => {
    const points = chosenTracks.flatMap((_track, i) => {
      const features = featureQueries[i]?.data?.body as
        | SpotifyApi.AudioFeaturesResponse
        | undefined;
      return features
        ? [{ x: features.valence * 600, y: 600 - features.energy * 600 }]
        : [];
    });
    if (points.length < 2) return;
    let cancelled = false;
    renderCurveImage(points)
      .then((url) => {
        if (!cancelled) setCoverDataUrl(url);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [coverKey]);

  const createPlaylist = trpc.spotify.postPlaylist.useMutation();
  const uploadCover = trpc.spotify.uploadPlaylistCover.useMutation();

  const handleCreate = () => {
    createPlaylist.mutate(
      { tracks: pluck("uri", chosenTracks), name: PLAYLIST_NAME },
      {
        onSuccess: (uri) => {
          posthog.capture("map_playlist_created", {
            track_count: chosenTracks.length,
          });
          const playlistId = uri.split(":").pop() ?? "";
          if (playlistId && coverDataUrl) {
            uploadCover.mutate({
              playlistId,
              image: toCoverBase64(coverDataUrl),
            });
          }
        },
      }
    );
  };

  const handleRestart = () => {
    posthog.capture("map_restarted", {
      playlist_saved: createPlaylist.isSuccess,
    });
    removeAll();
    setStep("Start");
  };

  const saving = createPlaylist.isLoading || uploadCover.isLoading;
  const playlistUrl = createPlaylist.data
    ? `https://open.spotify.com/playlist/${createPlaylist.data
        .split(":")
        .pop()}`
    : "";
  const showOpen =
    createPlaylist.isSuccess &&
    (!coverDataUrl || uploadCover.isSuccess || uploadCover.isError);

  return (
    <div className="grid-cols-layout grid justify-items-center overflow-hidden">
      <div className="mb-4 mt-8 px-4 text-center text-white">
        <h3 className="text-lg font-semibold">Your playlist is complete.</h3>
        <h1 className="text-xl font-bold">{PLAYLIST_NAME}</h1>
      </div>
      {coverDataUrl ? (
        <img
          src={coverDataUrl}
          alt="Curve of your ten chosen tracks used as the playlist cover"
          className="mb-4 h-40 w-40 rounded-xl shadow-lg"
        />
      ) : (
        <div className="mb-4 flex h-40 w-40 items-center justify-center rounded-xl bg-black/30 text-center text-xs text-white/70">
          Drawing your curve…
        </div>
      )}
      <div className="relative mb-[-1rem] max-w-sm overflow-x-hidden overflow-y-scroll">
        {chosenTracks.map((track, index) => (
          <div key={track.id} className="px-4">
            <MotionWrapper
              index={index}
              className="flex w-full items-center justify-between"
            >
              <PreviewWrapper previewUrl={track.preview_url}>
                <Track track={track} />
              </PreviewWrapper>
              <SpotifyLink uri={track.uri} />
            </MotionWrapper>
          </div>
        ))}
      </div>
      <div className="pointer-events-none z-10 m-[-1rem] w-full bg-gradient-to-t from-plum to-transparent" />
      <div className="m-4 flex w-full flex-col items-center justify-center gap-4 bg-plum p-4">
        <button
          onClick={handleRestart}
          className="text-sm font-semibold text-white/70 underline hover:text-white"
        >
          Start over
        </button>
        {showOpen ? (
          <button
            className="w-full max-w-[22rem] rounded-full bg-[white] p-4 text-lg font-semibold text-plum hover:scale-105 active:scale-95"
          >
            <a
              href={playlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex justify-center gap-2"
            >
              <img className="h-6" src="/spotify.png" alt="Spotify logo" />
              OPEN SPOTIFY
            </a>
          </button>
        ) : (
          <button
            className="flex w-full max-w-[22rem] justify-center gap-2 rounded-full bg-[white] p-4 text-lg font-semibold text-plum hover:scale-105 active:scale-95 disabled:opacity-60"
            onClick={handleCreate}
            disabled={saving || !coverDataUrl}
          >
            <img className="h-6" src="/spotify.png" alt="Spotify logo" />
            {!coverDataUrl
              ? "DRAWING COVER…"
              : saving
              ? "SAVING…"
              : "ADD TO SPOTIFY"}
          </button>
        )}
      </div>
    </div>
  );
};

export default MapPlaylist;
