import { z } from "zod";
import wdk from "wikibase-sdk/wikidata.org";

import { router, protectedProcedure } from "@/server/trpc/trpc";

export const time_range = z.enum(["long_term", "medium_term", "short_term"]);

export const tracksRouter = router({
  getUserTopTracks: protectedProcedure
    .input(
      z.object({
        timeRange: time_range,
        limit: z.number().max(50).optional(),
        offset: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const tracks = await ctx.spotify.getMyTopTracks({
        time_range: input.timeRange,
        limit: input.limit ?? 5,
        offset: input.offset ?? 0,
      });
      return tracks?.body?.items;
    }),
  getAllUserLikedTracks: protectedProcedure.query(async ({ ctx }) => {
    const tracks = [];
    const limit = 50;
    const results = await ctx.spotify.getMySavedTracks({
      offset: 0,
      limit,
    });
    tracks.push(...results?.body?.items);
    const count = Math.floor(results?.body?.total / limit);
    // const count = 0;

    async function paginate(i: number) {
      console.log("iterator", i);
      try {
        const results = await ctx.spotify.getMySavedTracks({
          limit,
          offset: (i + 1) * limit,
        });
        tracks.push(...results?.body?.items);
      } catch (e) {
        console.error(e);
      }
    }

    const workers = Array(count)
      .fill(null)
      .map((_, i) => paginate(i));

    await Promise.allSettled(workers);

    return tracks;
  }),
});
