const getImageSize = (images: SpotifyApi.ImageObject[], size = 300) => {
  const img = images.find((image) => image.height === size) || images[0];
  return img?.url || "";
};

export const Art = ({
  track,
  onClick,
}: {
  track: SpotifyApi.TrackObjectFull;
  onClick?: () => void;
}) => {
  return (
    <div
      className="flex cursor-pointer items-center gap-4 p-2"
      onClick={onClick}
    >
      <img
        className="block h-16 w-16 shrink-0 rounded-xl object-cover shadow-sm"
        height="56"
        width="56"
        src={getImageSize(track.album.images)}
        alt=""
      />
    </div>
  );
};
