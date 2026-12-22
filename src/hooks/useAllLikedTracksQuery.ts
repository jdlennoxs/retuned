import { trpc } from "@/utils/trpc";
import { any, equals } from "ramda";

export const useAllLikedTracksQuery = () => {
  const { data: tracks, isLoading } =
    trpc.tracks.getAllUserLikedTracks.useQuery();
  return {
    data: tracks ?? [],
    isLoading: any(equals(true))([isLoading]),
  };
};
