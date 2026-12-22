import { trpc } from "@/utils/trpc";
import { any, equals, flatten, map, path, pipe, pluck } from "ramda";

export const useRecentTracksQuery = () => {
  const { data: recent, isLoading: isLoading } =
    trpc.tracks.getUserRecentTracks.useQuery();

  return {
    data: recent
      ? (pipe(
          path(["body", "items"]),
          pluck("track")
        )(recent) as SpotifyApi.TrackObjectFull[])
      : [],
    isLoading: any(equals(true))([isLoading]),
  };
};
