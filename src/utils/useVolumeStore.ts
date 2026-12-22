import { create } from "zustand";

interface VolumeState {
  volume: number[];
  max: number;
  step: number;
  setVolume: (volume: number[]) => void;
}

const useVolumeStore = create<VolumeState>((set) => ({
  max: 0.75,
  step: 0.05,
  volume: [0.25],
  setVolume: (volume) => set({ volume }),
}));

export default useVolumeStore;
