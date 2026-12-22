import { router } from "../trpc";
import { albumRouter } from "./albums";
import { artistsRouter } from "./artists";
import { spotifyRouter } from "./spotify";
import { tracksRouter } from "./tracks";

export const appRouter = router({
  spotify: spotifyRouter,
  tracks: tracksRouter,
  artists: artistsRouter,
  albums: albumRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
