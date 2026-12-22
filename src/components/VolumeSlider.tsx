import { Slider } from "@/components/ui/slider";
import useVolumeStore from "@/utils/useVolumeStore";

export const VolumeSlider = () => {
  const { volume, max, step, setVolume } = useVolumeStore();
  return (
    <Slider
      defaultValue={volume}
      max={max}
      step={step}
      onValueCommit={setVolume}
    />
  );
};
