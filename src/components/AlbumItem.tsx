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

export const AlbumItem = ({ album, index }: any) => {
  console.log(album);
  return (
    <motion.div
      className="mx-auto flex max-w-sm items-center justify-between px-4"
      key={album.id}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-4 p-2">
        <CardTitle className="text-white">#{index + 1}.</CardTitle>
        <img
          className="h-16 w-16 object-cover shadow-sm"
          height="56"
          width="56"
          src={getImageSize(album.images)}
          alt=""
        />
        <p className="font-semibold text-white">{album.name}</p>
        <p className="font-semibold text-white">{album.artists[0]}</p>
      </div>

      <a className="shrink-0" href={album.uri}>
        <img className="h-6" src="/spotify-white.png" alt="Spotify logo" />
      </a>
    </motion.div>
  );
};
