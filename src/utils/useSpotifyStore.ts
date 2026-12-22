import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface SpotifyState {
  loaded: boolean;
  recommendations: SpotifyApi.RecommendationTrackObject[][];
  setRecommendations: (
    recommendations: SpotifyApi.RecommendationTrackObject[]
  ) => void;
  features: SpotifyApi.AudioFeaturesResponse[];
  setFeatures: (features: SpotifyApi.AudioFeaturesResponse) => void;

  tracks: SpotifyApi.TrackObjectFull[];
  artists: SpotifyApi.ArtistObjectFull[];
  setTracks: (tracks: SpotifyApi.TrackObjectFull[]) => void;
  setArtists: (artists: SpotifyApi.ArtistObjectFull[]) => void;
  setLoaded: () => void;
}

const useSpotifyStore = create<SpotifyState>()(
  devtools(
    (set) => ({
      loaded: false,
      tracks: [],
      artists: [],
      features: [],
      recommendations: [],
      setFeatures: (features) =>
        set((state) => ({
          features: [...state.features, features],
        })),
      setRecommendations: (recommendations) =>
        set((state) => ({
          recommendations: [...state.recommendations, recommendations],
        })),
      setTracks: (tracks) => set({ tracks }),
      setArtists: (artists) => set({ artists }),

      setLoaded: () => set({ loaded: true }),
    }),
    { name: "spotify-store" }
  )
);

export default useSpotifyStore;
