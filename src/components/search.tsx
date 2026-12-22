import { type ComboBoxItemType, Combobox } from "@/components/ui/combobox";
import useRecommenderStore from "@/utils/useRecommenderStore";
import { useSearchQuery } from "@/utils/useSearchQuery";
import { useEffect, useMemo, useState } from "react";

const Search = () => {
  const [value, setValue] = useState<string>("");
  const { data: results, isLoading } = useSearchQuery({ query: value });
  const { addChosenTrack } = useRecommenderStore();
  return (
    <Combobox
      items={results}
      selectItemMsg="Select a track to start..."
      searchPlaceholder="Type to search"
      noResultsMsg="No tracks found"
      loadingMsg="Loading..."
      isLoading={isLoading}
      onSearchChange={setValue}
      onSelect={addChosenTrack}
    />
  );
};

export default Search;
