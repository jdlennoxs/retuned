import { head, last, pluck, uniqBy } from "ramda";
import { useCallback, useState } from "react";
import { trpc } from "../utils/trpc";
import useRecommenderStore from "../utils/useSpotifyStore";
import Loading from "./Loading";
import { TrackItem } from "@/components/TrackItem";
import { ArtistItem } from "@/components/ArtistItem";
import { AlbumItem } from "@/components/AlbumItem";
import { useGetListenedTracksQuery } from "@/utils/useGetListenedTracksQuery";
import { useRecentTracksQuery } from "@/hooks/useRecentTracksQuery";
import { useTopTracksQuery } from "@/hooks/useTopTracksQuery";
//["#8f83d8", "#393359", "#ffc661"]
const Playlist = ({ artists, albums }) => {
  // const { data: tracks } = trpc.tracks.getUserTopTracks.useQuery();
  // const { data: artists } = trpc.artists.getUserTopArtists.useQuery({
  //   limit: 5,
  //   timeRange: "short_term",
  // });
  // const { data: tracks } = useTopTracksQuery("short_term");
  // const { data: tracks, isLoading } = useRecentTracksQuery();
  // if (isLoading) return null;
  return (
    <div className="justify-items-center">
      {/* {tracks?.map((track, index) => (
        <TrackItem track={track} index={index} key={track.id} />
      ))} */}
      <div className="overflow-x-hidden overflow-y-scroll">
        {artists?.map((artist, index) => (
          <ArtistItem artist={artist} index={index} key={artist.id} />
        ))}
        {albums?.map((album, index) => (
          <AlbumItem album={album} index={index} key={album.id} />
        ))}
      </div>
    </div>
  );
};

export default Playlist;
