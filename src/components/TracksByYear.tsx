"use client";
import {
  VictoryChart,
  VictoryBar,
  VictoryTheme,
  VictoryAxis,
  VictoryTooltip,
  VictoryStack,
  VictoryArea,
} from "victory";
import { getReleaseYearsFrequency } from "@/utils/getReleaseYearFrequency";
import { pluck, uniq } from "ramda";
import { useAllLikedTracksQuery } from "@/hooks/useAllLikedTracksQuery";
import { useTopTracksQuery } from "@/hooks/useTopTracksQuery";

const BarChart = () => {
  const { data: liked, isLoading } = useAllLikedTracksQuery();
  const { data: short } = useTopTracksQuery("short_term");
  const { data: long } = useTopTracksQuery("long_term");
  const { data: medium } = useTopTracksQuery("medium_term");
  if (isLoading) return null;
  const likedByYear = getReleaseYearsFrequency(
    uniq([...pluck("track", liked), ...long, ...medium])
  );
  const longByYear = getReleaseYearsFrequency(medium);
  const shortByYear = getReleaseYearsFrequency(short);
  return (
    <VictoryChart
      theme={VictoryTheme.material}
      domainPadding={10}
      height={250}
      minDomain={{ y: 0 }}
      domain={{ x: [likedByYear[0].x, new Date().getFullYear()] }}
      scale={{ y: "linear" }}
    >
      {/* <VictoryStack> */}
      <VictoryBar
        style={{ data: { fill: "#8f83d8" } }}
        data={likedByYear}
        labels={({ datum }) => `${datum.tracks}`}
        labelComponent={<VictoryTooltip />}
        cornerRadius={{ top: 1, bottom: 0 }}
        interpolation="basis"
        barRatio={0.3}
        barWidth={2}
      />
      {/* <VictoryBar
        style={{ data: { fill: "#301ddb" } }}
        data={longByYear}
        labels={({ datum }) => `${datum.tracks}`}
        labelComponent={<VictoryTooltip />}
        cornerRadius={{ top: 1, bottom: 0 }}
        barRatio={0.3}
        barWidth={2}
        interpolation="basis"
      /> */}
      <VictoryBar
        style={{ data: { fill: "#ffda61" } }}
        data={shortByYear}
        labels={({ datum }) => `${datum.tracks}`}
        labelComponent={<VictoryTooltip />}
        cornerRadius={{ top: 1, bottom: 0 }}
        barRatio={0.3}
        barWidth={2}
        interpolation="basis"
      />
      {/* </VictoryStack> */}
      <VictoryAxis tickFormat={(t) => t} />
    </VictoryChart>
  );
};
export default BarChart;
