import { trpc } from "./trpc";

export const useSearchQuery = ({ query }) => {
  const { data: tracks, isLoading } = trpc.spotify.searchTracks.useQuery({
    query,
  });
  return {
    data: tracks ?? [],
    isLoading,
  };
};
