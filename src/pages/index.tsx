import { signIn, useSession } from "next-auth/react";
import { any, equals, last } from "ramda";
import { useEffect } from "react";
import Info from "../components/Info";
import Playlist from "../components/Playlist";
import SwipeableTrackCards from "../components/SwipeableTrackCards";
import recommendationParamSelector from "../utils/recommendationParameterSelector";

import { trpc } from "../utils/trpc";
import useRecommenderStore from "../utils/useRecommenderStore";
import { Combobox } from "@/components/ui/combobox";
import Search from "@/components/search";

export default function Home({ isOpen, closeInfo }) {
  const { status } = useSession();
  const { chosenTracks, startTrack, step, features } = useRecommenderStore();
  useEffect(() => {
    if (status === "unauthenticated") {
      signIn(); // Force sign in to hopefully resolve error
    }
  }, [status]);

  const track = trpc.spotify.getEnrichedTrack.useQuery({
    trackId: startTrack?.id,
  });
  console.log(track);
  const isFinished = false;

  if (isFinished)
    return (
      <Playlist
        isLoading={any(equals(true))([
          isFetchingFeature,
          isFetchingRecommendation,
        ])}
      />
    );

  return (
    <>
      {isOpen && <Info closeInfo={closeInfo} />}
      {status === "authenticated" && (
        <>{!startTrack ? <Search /> : <>Here</>}</>
      )}
    </>
  );
}
