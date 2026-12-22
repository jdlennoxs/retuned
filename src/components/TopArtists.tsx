import { ArtistItem } from "@/components/ArtistItem";
import { useTopArtistsQuery } from "@/hooks/useTopArtistsQuery";
const TopArtists = () => {
  const { data: artists } = { data: [] }; // useTopArtistsQuery();
  return (
    <div className="grid-cols-layout grid justify-items-center">
      <div className="overflow-x-hidden overflow-y-scroll">
        {artists?.map((artist, index) => (
          <ArtistItem artist={artist} index={index} key={artist.id} />
        ))}
      </div>
    </div>
  );
};

export default TopArtists;
