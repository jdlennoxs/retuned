import {
  any,
  equals,
  flatten,
  identity,
  map,
  path,
  pipe,
  take,
  uniq,
} from "ramda";
import { trpc } from "@/utils/trpc";

export const useTopTracksQuery = (timeRange, select = identity) => {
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
  const { data: tracks, isLoading: isLoadingShort } =
    trpc.tracks.getUserTopTracks.useQuery(
      {
        timeRange,
        limit: 50,
      },
      { select }
    );

  return {
    data: tracks ?? [],
    isLoading: any(equals(true))([isLoadingShort]),
  };
};
