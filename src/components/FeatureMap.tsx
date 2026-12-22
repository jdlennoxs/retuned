import { last } from "ramda";
import posthog from "posthog-js";
import useMapperStore from "@/utils/useMapperStore";
import { trpc } from "@/utils/trpc";
import Cube from "@/components/Cube";
import { pickDirections } from "@/utils/directionPicker";

const FeatureMap = () => {
  const { chosenTracks, addChosenTrack } = useMapperStore();
  const current = last(chosenTracks);
  const originalArtistIds = new Set(
    current?.artists.map((artist) => artist.id)
  );

  const recommendations = trpc.spotify.getRecommendations.useQuery(
    { seedTracks: current?.id },
    { enabled: !!current }
  );

  const historyTracks = chosenTracks.slice(0, -1);
  const candidateTracks =
    current && recommendations.isSuccess
      ? recommendations.data.body.tracks.filter(
          (track) =>
            track.id !== current.id &&
            !chosenTracks.some((chosen) => chosen.id === track.id) &&
            track.preview_url !== null &&
            !track.artists.some((artist) => originalArtistIds.has(artist.id))
        )
      : [];

  const tracks = current ? [current, ...candidateTracks] : [];

  const featureQueries = trpc.useQueries((query) =>
    tracks.map((track) => query.spotify.getTrackFeatures(track.id))
  );
  const historyFeatureQueries = trpc.useQueries((query) =>
    historyTracks.map((track) => query.spotify.getTrackFeatures(track.id))
  );

  const hasError =
    recommendations.isError ||
    featureQueries.some((query) => query.isError) ||
    historyFeatureQueries.some((query) => query.isError);

  // The cube renders immediately with the new current; arrows wait for candidates.
  const plottedTracks = tracks.map((track, index) => ({
    track,
    features: featureQueries[index]?.data?.body,
  }));
  const historyPlots = historyTracks.map((track, index) => ({
    track,
    features: historyFeatureQueries[index]?.data?.body,
  }));
  const currentFeatures = plottedTracks[0]?.features;
  const candidatesReady =
    recommendations.isSuccess &&
    featureQueries.slice(1).every((query) => query.isSuccess);
  const directions =
    currentFeatures && candidatesReady
      ? pickDirections(currentFeatures, plottedTracks.slice(1))
      : undefined;

  const handleSelect = (track: SpotifyApi.TrackObjectFull) => {
    if (track.id === current?.id) return;
    if (chosenTracks.some((chosen) => chosen.id === track.id)) return;
    posthog.capture("map_track_selected", {
      chosen_count: chosenTracks.length + 1,
    });
    addChosenTrack(track);
  };

  if (hasError)
    return (
      <div className="m-auto text-white">
        Could not load recommendations. Please try again.
      </div>
    );
  if (!current || !currentFeatures) return <div>Loading...</div>;
  return (
    <Cube
      tracks={plottedTracks}
      history={historyPlots}
      directions={directions}
      onSelect={handleSelect}
    />
  );
};

export default FeatureMap;
