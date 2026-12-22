import { filter, groupBy, isNil, map, pipe, prop, toPairs } from "ramda";

export const getReleaseYearsFrequency = pipe(
  map((track) => ({
    year: track.album.release_date
      ? new Date(track.album.release_date).getFullYear()
      : null,
    name: track.name,
  })), // Extract release dates
  filter((track) => !isNil(track.year)), // Remove tracks with missing or invalid dates
  groupBy(prop("year")), // Group tracks by year
  toPairs, // Convert the grouped object to pairs
  map(([year, tracks]) => ({
    x: parseInt(year),
    y: tracks.length,
    tracks: tracks.map((track) => track.name),
  })) // Convert to the desired shape
);
