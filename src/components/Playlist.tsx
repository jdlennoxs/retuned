import { head, last, pluck, uniqBy } from "ramda";
import { useState } from "react";
import posthog from "posthog-js";
import { getTitle } from "../utils/getTitle";
import recommendationParamSelector from "../utils/recommendationParameterSelector";
import { trpc } from "../utils/trpc";
import useMatcherStore from "@/utils/useMatcherStore";
import Loading from "./Loading";
import { Track } from "./Track";
import { MotionWrapper } from "./MotionWrapper";
import { PreviewWrapper } from "./PreviewWrapper";
import { SpotifyLink } from "./SpotifyLink";
//["#8f83d8", "#393359", "#ffc661"]
const Playlist = ({ isLoading }: { isLoading: boolean }) => {
  const [randomNumber] = useState(Math.random());

  const { chosenTracks, recommendations, removeAll } = useMatcherStore(
    (state) => state
  );

  const params = useMatcherStore(recommendationParamSelector);

  const playlist = uniqBy(
    (x) => x?.id,
    chosenTracks.concat(last(recommendations))
  );
  const createPlaylist = trpc.spotify.postPlaylist.useMutation();
  const title = getTitle({
    name: head(playlist).name,
    targetEnergy: params.target_energy,
    targetValence: params.target_valence,
    randomNumber,
  });
  const handleCreate = async () => {
    const tracks = pluck("uri", playlist);
    createPlaylist.mutate(
      { tracks, name: title },
      {
        onSuccess: () => {
          posthog.capture("match_playlist_created", {
            track_count: tracks.length,
          });
        },
      }
    );
  };

  return (
    <div className="grid-cols-layout grid justify-items-center overflow-hidden">
      {isLoading ? (
        <Loading />
      ) : (
        <>
          <div className="mt-8 mb-4 px-4 text-center text-white">
            <h3 className="text-lg font-semibold">
              Your playlist is complete.
            </h3>
            <h1 className="text-xl font-bold">{title}</h1>
          </div>
          <div className="overflow-x-hidden overflow-y-scroll max-w-sm mb-[-1rem] relative">

            {playlist?.map((track, index) => (
              <div key={track.id} className="px-4">
                <MotionWrapper index={index} className="flex justify-between w-full items-center">
                  <PreviewWrapper previewUrl={track.preview_url}>
                    <Track track={track} />
                  </PreviewWrapper>
                  <SpotifyLink uri={track.uri} />
                </MotionWrapper>
              </div>
            ))}
          </div>
          <div className="w-full bg-gradient-to-t from-plum to-transparent pointer-events-none z-10 m-[-1rem]"></div>
          <div
            className="m-4 flex w-full flex-col items-center justify-center gap-4 bg-plum p-4 "
          >
            {createPlaylist.isSuccess ? (
              <button
                className="w-full max-w-[22rem] rounded-full bg-[white] p-4 text-lg font-semibold text-plum hover:scale-105 active:scale-95"
              >
                <a
                  href={createPlaylist.data}
                  className="flex justify-center gap-2"
                >
                  <img className="h-6" src="/spotify.png" alt="Spotify logo" />
                  OPEN SPOTIFY
                </a>
              </button>
            ) : (
              <button
                className="flex w-full max-w-[22rem] justify-center gap-2 rounded-full bg-[white] p-4 text-lg font-semibold text-plum hover:scale-105 active:scale-95"
                onClick={handleCreate}
              >
                {createPlaylist.isLoading ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="h-6 w-6 animate-bounce-slow"
                  >
                    <path
                      strokeLinecap="round"
                      stroke="currentColor"
                      strokeLinejoin="round"
                      d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z"
                    />
                  </svg>
                ) : (
                  <>
                    <img
                      className="h-6"
                      src="/spotify.png"
                      alt="Spotify logo"
                    />
                    ADD TO SPOTIFY
                  </>
                )}
              </button>
            )}
            <button
              className="w-full max-w-[22rem] rounded-full bg-lilac p-4 text-lg font-semibold text-white hover:scale-105 active:scale-95"
              onClick={() => {
                posthog.capture("match_restarted", {
                  playlist_saved: createPlaylist.isSuccess,
                });
                removeAll();
              }}
            >
              START AGAIN
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Playlist;
