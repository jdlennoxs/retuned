import { any, equals, flatten, map, path, pipe, take, uniq } from "ramda";
import { trpc } from "./trpc";

export const useGetListenedTracksQuery = () => {
  // const { data: longTracks, isLoading: isLoadingLong } =
  //   trpc.spotify.getUserTopTracks.useQuery({
  //     timeRange: "long_term",
  //     limit: 50,
  //   });
  // const { data: mediumTracks, isLoading: isLoadingMedium } =
  //   trpc.spotify.getUserTopTracks.useQuery({
  //     timeRange: "medium_term",
  //     limit: 5,
  //   });
  const { data: shortTracks, isLoading: isLoadingShort } =
    trpc.tracks.getUserTopTracks.useQuery({
      timeRange: "short_term",
      limit: 50,
    });

  return {
    data: shortTracks ?? [],
    //  pipe(
    //   map(path(["body", "items"])),
    //   flatten,
    //   uniq,
    //   take(15)
    // )([shortTracks]) as SpotifyApi.TrackObjectFull[],

    isLoading: any(equals(true))([isLoadingShort]),
  };
};

useGetListenedTracksQuery.defaultProps = {
  limit: 10,
};
