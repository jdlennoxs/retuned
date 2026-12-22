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

export const useSavedAlbumQuery = (select = identity) => {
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
  const { data: albums, isLoading } = trpc.albums.getUserAlbums.useQuery(
    undefined,
    { select }
  );

  console.log(albums);

  return {
    data: albums ?? [],
    isLoading,
  };
};
