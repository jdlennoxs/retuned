import { useTopArtistsQuery } from "@/hooks/useTopArtistsQuery";
import HighlightSection from "../section";
import { useCallback } from "react";
import ArtistTile from "../ArtistTile";
import { ArtistItem } from "../ArtistItem";
import { ScrollArea } from "../ui/scroll-area";
import Playlist from "../Playlist";
import { tail } from "ramda";

const timeRangeMap = {
  long: "long_term",
  medium: "medium_term",
  short: "short_term",
};

const TopArtistCard = ({ timeRange = "long" }) => {
  const { data: artists, isLoading } = useTopArtistsQuery({
    timeRange: timeRangeMap[timeRange],
    limit: 6,
  });
  if (isLoading) return <>Loading</>;

  return (
    <div className="rounded-xl bg-slate-900 p-8">
      <div className="grid grid-cols-2 gap-6 align-middle sm:grid-cols-6">
        {artists.map((artist, index) => (
          <ArtistTile artist={artist} key={artist.id} index={index} />
        ))}
      </div>
    </div>
  );
};

export default TopArtistCard;
