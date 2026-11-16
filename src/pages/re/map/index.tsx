import FeatureMap from "@/components/FeatureMap";
import MapPlaylist from "@/components/MapPlaylist";
import Search from "@/components/Search";
import useMapperStore from "@/utils/useMapperStore";
import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";

export default function Map() {
  const { status } = useSession();
  const step = useMapperStore((state) => state.step);
  const chosenCount = useMapperStore((state) => state.chosenTracks.length);
  useEffect(() => {
    if (status === "unauthenticated") {
      signIn(); // Force sign in to hopefully resolve error
    }
  }, [status]);

  if (step === "Start") {
    return (
      <div className="mx-auto mt-8 flex w-full justify-between px-4 sm:w-96">
        <Search />
      </div>
    );
  }
  if (chosenCount >= 10) {
    return <MapPlaylist />;
  }
  return <FeatureMap />;
}
