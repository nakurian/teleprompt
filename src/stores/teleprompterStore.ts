import { create } from 'zustand';

interface TeleprompterState {
  text: string;
  fontSize: number;
  speed: number;
  isPlaying: boolean;
  isEditMode: boolean;
  bgOpacity: number;

  setText: (text: string) => void;
  setFontSize: (size: number) => void;
  setSpeed: (speed: number) => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  toggleEditMode: () => void;
  setBgOpacity: (opacity: number) => void;
  reset: () => void;
}

export const useTeleprompterStore = create<TeleprompterState>((set) => ({
  text: '',
  fontSize: 32,
  speed: 3,
  isPlaying: false,
  isEditMode: true,
  bgOpacity: 0.85,

  setText: (text) => set({ text }),
  setFontSize: (size) => set({ fontSize: size }),
  setSpeed: (speed) => set({ speed: Math.max(1, Math.min(10, speed)) }),
  togglePlay: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
      // Auto-switch to prompter view when playing so the container is visible
      isEditMode: !state.isPlaying ? false : state.isEditMode,
    })),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  toggleEditMode: () => set((state) => ({ isEditMode: !state.isEditMode })),
  setBgOpacity: (opacity) => set({ bgOpacity: Math.max(0.3, Math.min(1.0, opacity)) }),
  reset: () => set({ isPlaying: false }),
}));
