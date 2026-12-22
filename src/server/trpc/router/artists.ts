import { z } from "zod";
import wdk from "wikibase-sdk/wikidata.org";

import {
  router,
  protectedProcedure,
  publicProcedure,
} from "@/server/trpc/trpc";

export const time_range = z.enum(["long_term", "medium_term", "short_term"]);
type time_range = z.infer<typeof time_range>;

export const artistsRouter = router({
  getUserTopArtists: protectedProcedure
    .input(
      z.object({
        timeRange: time_range,
        limit: z.number().max(50).optional(),
        offset: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const artists = await ctx.spotify.getMyTopArtists({
        time_range: input.timeRange,
        limit: input.limit || 10,
        offset: input.offset || 0,
      });
      const iterator = Array.from(artists?.body?.items).entries();
      const results = [];
      const sleep = (t: number) => new Promise((rs) => setTimeout(rs, t));
      async function sparqlQuery(
        iterator: Iterable<SpotifyApi.ArtistObjectFull>[],
        i: number
      ) {
        for (const [index, item] of iterator) {
          await sleep(250);
          console.log(`Worker#${i}: ${index},${item.id}`);
          const sparql = `
              SELECT ?cc ?country ?location
            WHERE {
              ?item wdt:P1902 "${item.id}".
              OPTIONAL { ?item wdt:P17 [wdt:P625 ?country] }
              OPTIONAL { ?item wdt:P495 [wdt:P625 ?country] }
              OPTIONAL { ?item wdt:P27 [wdt:P625 ?country] }
              OPTIONAL { ?item wdt:P740 [wdt:P625 ?location] }
              OPTIONAL { ?item wdt:P551 [wdt:P625 ?location] }
              OPTIONAL { ?item wdt:P27 [wdt:P8714 ?cc] }
              OPTIONAL { ?item wdt:P27 [wdt:P298 ?cc] }
              OPTIONAL { ?item wdt:P495 [wdt:P8714 ?cc] }
              OPTIONAL { ?item wdt:P495 [wdt:P298 ?cc] }
              OPTIONAL { ?item wdt:P17 [wdt:P8714 ?cc]}
              OPTIONAL { ?item wdt:P17 [wdt:P298 ?cc]}
             }
            LIMIT 1
            `;
          const url = wdk.sparqlQuery(sparql);
          try {
            const topTracks = await ctx.spotify.getArtistTopTracks(
              item.id,
              "GB"
            );
            // return await ctx.spotify.getArtistTopTracks(item.id, "EN");
            await fetch(url, {
              method: "GET",
              headers: new Headers({
                "User-Agent":
                  "Re:wrapped/0.0 (https://rewrapped.jdlennoxs.com/; jack.scott10@gmail.com)",
              }),
            })
              .then((res) => res.text())
              .then(wdk.simplify.sparqlResults)
              .then((res) => {
                const aa = artists.body.items.find((a) => a.id === item.id);
                aa.location = { ...res[0] };
                aa.topTracks = topTracks?.body?.tracks;
              }); //results.push({ ...item, ...res[0] }));
          } catch (e) {
            console.error(e);
          }
        }
      }

      const workers = Array(5).fill(iterator).map(sparqlQuery);
      //    ^--- starts workers sharing the same iterator
      await Promise.allSettled(workers);
      return artists?.body?.items;
    }),

  //   getRecommendations: protectedProcedure
  //     .input(
  //       z.object({
  //         seedArtists: z.string().optional(),
  //         seedTracks: z.string().optional(),
  //         target_valence: z.number().optional(),
  //         target_energy: z.number().optional(),
  //         target_danceability: z.number().optional(),
  //         target_acousticness: z.number().optional(),
  //         target_loudness: z.number().optional(),
  //       })
  //     )
  //     .query(async ({ ctx, input }) => {
  //       return await ctx.spotify.getRecommendations({
  //         limit: 26,
  //         seed_artists: input.seedArtists,
  //         seed_tracks: input.seedTracks,
  //       });
  //     }),
  //   getTrackFeatures: protectedProcedure
  //     .input(z.string())
  //     .query(async ({ ctx, input }) => {
  //       return await ctx.spotify.getAudioFeaturesForTrack(input);
  //     }),
  //   getLikedTracks: protectedProcedure
  //     .input(
  //       z.object({ limit: z.number().optional(), offset: z.number().optional() })
  //     )
  //     .query(async ({ ctx, input }) => {
  //       return await ctx.spotify.getMySavedTracks({
  //         limit: input.limit || 25,
  //         offset: input.offset || 0,
  //       });
  //     }),
  //   getUserRecentTracks: protectedProcedure
  //     .input(
  //       z.object({
  //         limit: z.number().optional(),
  //       })
  //     )
  //     .query(async ({ ctx, input }) => {
  //       return await ctx.spotify.getMyRecentlyPlayedTracks({
  //         limit: input.limit || 10,
  //         before: new Date().setHours(0, 0, 0, 0).valueOf(),
  //       });
  //     }),
  //   postPlaylist: protectedProcedure
  //     .input(z.object({ tracks: z.string().array(), name: z.string() }))
  //     .mutation(async ({ ctx, input }) => {
  //       const res = await ctx.spotify.createPlaylist(input.name);
  //       await ctx.spotify.addTracksToPlaylist(res.body.id, input.tracks);
  //       return res.body.uri;
  //     }),
});
