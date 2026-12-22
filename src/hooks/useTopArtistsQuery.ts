import type { time_range } from "@/server/trpc/router/artists";
import { trpc } from "@/utils/trpc";
import { any, equals, identity } from "ramda";

interface TopArtistsInterface {
  select?(
    artists: SpotifyApi.ArtistObjectFull[]
  ): SpotifyApi.ArtistObjectFull[];
  timeRange: typeof time_range;
}

export const useTopArtistsQuery = ({
  select = identity,
  limit = 10,
  timeRange,
}: TopArtistsInterface) => {
  const { data: artists, isLoading: isLoading } =
    trpc.artists.getUserTopArtists.useQuery({ timeRange, limit }, { select });
  return {
    data: artists ?? [],
    isLoading: any(equals(true))([isLoading]),
  };
};
