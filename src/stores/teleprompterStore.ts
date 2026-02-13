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

// Keys that get synced across windows via BroadcastChannel
const SYNC_KEYS = ['text', 'fontSize', 'speed', 'isPlaying', 'isEditMode', 'bgOpacity'] as const;

type SyncPayload = Partial<Pick<TeleprompterState, (typeof SYNC_KEYS)[number]>>;
type ChannelMessage =
  | { type: 'state-update'; data: SyncPayload }
  | { type: 'request-state' }
  | { type: 'full-state'; data: SyncPayload };

let channel: BroadcastChannel | null = null;
let isReceiving = false;

if (typeof window !== 'undefined') {
  channel = new BroadcastChannel('teleprompter-sync');
}

function broadcast(partial: SyncPayload) {
  if (!isReceiving && channel) {
    channel.postMessage({ type: 'state-update', data: partial } satisfies ChannelMessage);
  }
}

export const useTeleprompterStore = create<TeleprompterState>((set, get) => {
  // Listen for incoming messages from other windows
  if (channel) {
    channel.onmessage = (event: MessageEvent<ChannelMessage>) => {
      const msg = event.data;

      if (msg.type === 'state-update' || msg.type === 'full-state') {
        isReceiving = true;
        set(msg.data);
        isReceiving = false;
      } else if (msg.type === 'request-state') {
        // Another window just opened — send it our full current state
        const s = get();
        const full: SyncPayload = {};
        for (const key of SYNC_KEYS) full[key] = s[key] as never;
        channel!.postMessage({ type: 'full-state', data: full } satisfies ChannelMessage);
      }
    };

    // Request current state from any existing window (for overlay startup)
    channel.postMessage({ type: 'request-state' } satisfies ChannelMessage);
  }

  return {
    text: '',
    fontSize: 32,
    speed: 3,
    isPlaying: false,
    isEditMode: true,
    bgOpacity: 0.85,

    setText: (text) => {
      set({ text });
      broadcast({ text });
    },
    setFontSize: (size) => {
      set({ fontSize: size });
      broadcast({ fontSize: size });
    },
    setSpeed: (speed) => {
      const clamped = Math.max(1, Math.min(10, speed));
      set({ speed: clamped });
      broadcast({ speed: clamped });
    },
    togglePlay: () =>
      set((state) => {
        const next = {
          isPlaying: !state.isPlaying,
          isEditMode: !state.isPlaying ? false : state.isEditMode,
        };
        broadcast(next);
        return next;
      }),
    setIsPlaying: (playing) => {
      set({ isPlaying: playing });
      broadcast({ isPlaying: playing });
    },
    toggleEditMode: () =>
      set((state) => {
        const next = { isEditMode: !state.isEditMode };
        broadcast(next);
        return next;
      }),
    setBgOpacity: (opacity) => {
      const clamped = Math.max(0.3, Math.min(1.0, opacity));
      set({ bgOpacity: clamped });
      broadcast({ bgOpacity: clamped });
    },
    reset: () => {
      set({ isPlaying: false });
      broadcast({ isPlaying: false });
    },
  };
});
