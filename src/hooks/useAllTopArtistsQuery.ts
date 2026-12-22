import type { time_range } from "@/server/trpc/router/artists";
import { trpc } from "@/utils/trpc";
import { any, equals, identity, uniq } from "ramda";

interface TopArtistsInterface {
  select?(
    artists: SpotifyApi.ArtistObjectFull[]
  ): SpotifyApi.ArtistObjectFull[];
  timeRange: typeof time_range;
}

export const useTopArtistsQuery = ({
  select = identity,
  timeRange,
}: TopArtistsInterface) => {
  const { data: short, isLoading: isLoadingShort } =
    trpc.artists.getUserTopArtists.useQuery(
      { timeRange: "short_term", limit: 50 },
      { select }
    );
  const { data: medium, isLoading: isLoadingMedium } =
    trpc.artists.getUserTopArtists.useQuery(
      { timeRange: "medium_term", limit: 50 },
      { select }
    );
  const { data: long, isLoading: isLoadingLong } =
    trpc.artists.getUserTopArtists.useQuery(
      { timeRange: "long_term", limit: 50 },
      { select }
    );
  const artists = [];
  return {
    data: artists ?? [],
    isLoading: any(equals(true))([
      isLoadingShort,
      isLoadingMedium,
      isLoadingLong,
    ]),
  };
};
