/* eslint-disable @next/next/no-img-element */
import { motion } from "framer-motion";
import { pluck } from "ramda";
import ReactHoverObserver from "react-hover-observer";
import AudioPreview from "./AudioPreview";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

interface ArtistListingProps {
  artist: SpotifyApi.ArtistObjectFull;
  index: number;
}

const getImageSize = (images: SpotifyApi.ImageObject[], size = 300) => {
  const img = images.find((image) => image.height === size) || images[0];
  return img?.url || "";
};

const ArtistTile = ({ artist, index }: ArtistListingProps) => {
  return (
    <motion.div
      className="mx-auto flex max-w-sm items-center justify-between align-middle"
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
            <CardContent>
              <img
                className="rounded-3xl object-cover"
                height="300"
                width="300"
                src={getImageSize(artist.images)}
                alt=""
              />

              <p className="text-lg font-semibold text-white">{artist.name}</p>
            </CardContent>
          </>
        )}
      </ReactHoverObserver>
      {/* <a className="shrink-0" href={artist.uri}>
        <img className="h-6" src="/spotify-white.png" alt="Spotify logo" />
      </a> */}
    </motion.div>
  );
};
export default ArtistTile;
