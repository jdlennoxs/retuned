/* eslint-disable @next/next/no-img-element */
import { motion } from "framer-motion";
import { pluck } from "ramda";
import ReactHoverObserver from "react-hover-observer";
import AudioPreview from "./AudioPreview";
import { CardDescription, CardHeader, CardTitle } from "./ui/card";

interface ArtistListingProps {
  artist: SpotifyApi.ArtistObjectFull;
  index: number;
}

const getImageSize = (images: SpotifyApi.ImageObject[], size = 300) => {
  const img = images.find((image) => image.height === size) || images[0];
  return img?.url || "";
};

export const ArtistItem = ({ artist, index }: ArtistListingProps) => {
  return (
    <motion.div
      className="mx-auto flex max-w-sm items-center justify-between px-4"
      key={artist.id}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <ReactHoverObserver className={`max-w-xl grow`}>
        {({ isHovering }: { isHovering: boolean }) => (
          <>
            {artist.topTracks[0]?.preview_url && (
              <AudioPreview
                isPlaying={isHovering}
                url={artist.topTracks[0]?.preview_url}
              />
            )}
            <div className="flex items-center gap-4 p-2">
              <CardTitle className="text-white">#{index + 1}.</CardTitle>
              <img
                className="h-16 w-16 object-cover shadow-sm"
                height="56"
                width="56"
                src={getImageSize(artist.images)}
                alt=""
              />
              <p className="font-semibold text-white">{artist.name}</p>
            </div>
          </>
        )}
      </ReactHoverObserver>
      <a className="shrink-0" href={artist.uri}>
        <img className="h-6" src="/spotify-white.png" alt="Spotify logo" />
      </a>
    </motion.div>
  );
};
