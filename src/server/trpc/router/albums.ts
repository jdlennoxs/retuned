import { z } from "zod";

import { router, protectedProcedure } from "@/server/trpc/trpc";
import { pluck } from "ramda";

export const albumRouter = router({
  getUserAlbums: protectedProcedure.query(async ({ ctx }) => {
    const albums = [];
    const limit = 50;
    const results = await ctx.spotify.getMySavedAlbums({
      offset: 0,
      limit,
    });
    albums.push(...results?.body?.items);
    const count = Math.floor(results?.body?.total / limit);
    // const count = 0;

    async function paginate(i: number) {
      console.log("iterator", i);
      try {
        const results = await ctx.spotify.getMySavedAlbums({
          limit,
          offset: (i + 1) * limit,
        });
        albums.push(...results?.body?.items);
      } catch (e) {
        console.error(e);
      }
    }

    const workers = Array(count)
      .fill(null)
      .map((_, i) => paginate(i));

    await Promise.allSettled(workers);
    return pluck("album", albums);
  }),
});
