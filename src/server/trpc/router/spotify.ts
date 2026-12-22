import { z } from "zod";

import { protectedProcedure, router } from "../trpc";
import {
  flushPosthogLogs,
  posthogLog,
} from "../../common/posthog-logger";

export const time_range = z.enum(["long_term", "medium_term", "short_term"]);

export const spotifyRouter = router({
  getUserTopTracks: protectedProcedure
    .input(
      z.object({
        timeRange: time_range,
        limit: z.number().max(50).optional(),
        offset: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      return await ctx.spotify.getMyTopTracks({
        time_range: input.timeRange,
        limit: input.limit || 50,
        offset: input.offset || 0,
      });
    }),
  getRecommendations: protectedProcedure
    .input(
      z.object({
        seedArtists: z.string().optional(),
        seedTracks: z.string().optional(),
        target_valence: z.number().min(0).max(1).optional(),
        target_energy: z.number().min(0).max(1).optional(),
        target_danceability: z.number().min(0).max(1).optional(),
        target_acousticness: z.number().min(0).max(1).optional(),
        target_loudness: z.number().finite().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { seedArtists, seedTracks, ...targets } = input;
      return await ctx.spotify.getRecommendations({
        limit: 26,
        seed_artists: seedArtists,
        seed_tracks: seedTracks,
        ...targets,
      });
    }),
  getTrackFeatures: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      return await ctx.spotify.getAudioFeaturesForTrack(input);
    }),
  getLikedTracks: protectedProcedure
    .input(
      z.object({ limit: z.number().optional(), offset: z.number().optional() })
    )
    .query(async ({ ctx, input }) => {
      return await ctx.spotify.getMySavedTracks({
        limit: input.limit || 25,
        offset: input.offset || 0,
      });
    }),
  getUserRecentTracks: protectedProcedure
    .input(
      z.object({
        limit: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      return await ctx.spotify.getMyRecentlyPlayedTracks({
        limit: input.limit || 10,
      });
    }),
  postPlaylist: protectedProcedure
    .input(z.object({ tracks: z.string().array(), name: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const posthogDistinctId = ctx.session.user.id;
      try {
        const res = await ctx.spotify.createPlaylist(input.name);
        await ctx.spotify.addTracksToPlaylist(res.body.id, input.tracks);
        posthogLog.info("spotify playlist created", {
          track_count: input.tracks.length,
          ...(posthogDistinctId ? { posthogDistinctId } : {}),
        });
        await flushPosthogLogs();
        return res.body.uri;
      } catch (error) {
        posthogLog.error("spotify playlist creation failed", {
          track_count: input.tracks.length,
          error_type: error instanceof Error ? error.name : "unknown",
          ...(posthogDistinctId ? { posthogDistinctId } : {}),
        });
        await flushPosthogLogs();
        throw error;
      }
    }),
  uploadPlaylistCover: protectedProcedure
    .input(z.object({ playlistId: z.string(), image: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.spotify.uploadCustomPlaylistCoverImage(
        input.playlistId,
        input.image
      );
    }),
  search: protectedProcedure.input(z.string()).query(async ({ ctx, input }) => {
    const encodedQuery = encodeURIComponent(input);
    return await ctx.spotify.search(encodedQuery, ["track"], {
      limit: 20,
    });
  }),
});
