export interface ElectronAPI {
  openOverlay: () => void;
  closeOverlay: () => void;
  setOverlayClickThrough: (enabled: boolean) => void;
  onOverlayClosed: (callback: () => void) => () => void;
  onOverlayLockChanged: (callback: (locked: boolean) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
