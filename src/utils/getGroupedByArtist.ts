import {
  descend,
  filter,
  groupBy,
  isNil,
  map,
  pipe,
  prop,
  sort,
  sortBy,
  sortWith,
  toPairs,
} from "ramda";

export const getGroupedByArtist = pipe(
  map((track) => ({
    artist: track.artists[0].name,
    name: track.name,
  })),
  groupBy(prop("artist")), // Group tracks by year
  toPairs, // Convert the grouped object to pairs
  map(([artist, tracks]) => ({
    artist,
    number: tracks.length,
    tracks: tracks.map((track) => track.name),
  })),
  sortWith([descend(prop("number"))])
  // Convert to the desired shape
);
