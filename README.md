# Re:Tuned

A Spotify playlist generator. Sign in with Spotify, steer by audio
features, and save the result as a playlist in your account.

Originally bootstrapped with [create-t3-app](https://create.t3.gg/);
the boilerplate has since been replaced by the stack below.

## How it works

Two flows, both behind Spotify sign-in:

- **`/re/match`** — the original swipe flow. Seed tracks come from your
  top tracks; swipe right on tracks you're feeling and left on the
  rest. Each pick re-targets Spotify recommendations by energy/valence,
  and the finished set is saved as a playlist.
- **`/re/map`** — pick a starting track (recently played or search),
  then build a 10-track journey across an energy × valence feature
  map. The saved playlist ("Re:Tuned — energy × valence journey") gets
  a cover drawn from the curve through your ten tracks.

Track previews play on hover via `PreviewWrapper`/`AudioPreview`.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15.5 (pages router), React 19.3 |
| Language | TypeScript 5.9 |
| API | tRPC 10 (`@trpc/next`) + React Query 4, Zod-validated inputs |
| Auth | NextAuth v4 with the Spotify provider |
| State | Zustand stores (`useMatcherStore`, `useMapperStore`, `useRecommenderStore`) |
| Styling | Tailwind CSS 3 + PostCSS |
| Animation | framer-motion 12 |
| Spotify API | `spotify-web-api-node` (server-side, behind tRPC) |
| Analytics | PostHog (`posthog-js`, EU), proxied through `/ingest` rewrites in `next.config.mjs` |

## Getting started

Prerequisites: Node 26 (see `engines` in `package.json`) and pnpm.

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Create a Spotify app at
[developer.spotify.com](https://developer.spotify.com/dashboard) and
register the redirect URI `http://127.0.0.1:3000/api/auth/callback/spotify`.

### Environment variables

Validated at startup by `src/env/server.mjs` against `src/env/schema.mjs`:

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXTAUTH_SECRET` | In production | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Yes | e.g. `http://127.0.0.1:3000` locally |
| `SPOTIFY_CLIENT_ID` | Yes | From your Spotify app |
| `SPOTIFY_CLIENT_SECRET` | Yes | From your Spotify app |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | For analytics | PostHog project token (EU) |
| `NEXT_PUBLIC_POSTHOG_HOST` | No | Defaults to `https://eu.i.posthog.com` |

## Scripts

```bash
pnpm dev     # development server
pnpm build   # production build (also runs ESLint + type checking)
pnpm start   # serve the production build
pnpm lint    # next lint (deprecated upstream; ESLint CLI migration pending)
```

## Project structure

```
src/
  pages/
    index.tsx              landing (forces sign-in)
    auth/signin.tsx        Spotify sign-in page
    re/match/              swipe flow
    re/map/                feature-map flow
    api/auth/[...nextauth].ts
    api/trpc/[trpc].ts
  server/trpc/router/spotify.ts   top tracks, recommendations, audio
                                  features, liked/recent tracks, search,
                                  playlist creation + cover upload
  components/              Playlist, MapPlaylist, FeatureMap, Search, …
  utils/                   Zustand stores, tRPC client, feature helpers
  env/                     Zod env schemas (server + client)
```

## Deployment

Deployed on Vercel. Set the environment variables above in the Vercel
project (Production scope), and add the production redirect URI
(`https://<your-domain>/api/auth/callback/spotify`) to your Spotify app.
