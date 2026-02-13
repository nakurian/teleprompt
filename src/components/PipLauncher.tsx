'use client';

import { useState, useEffect, useCallback } from 'react';

interface PipLauncherProps {
  isSupported: boolean;
  isPipActive: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export default function PipLauncher({
  isSupported,
  isPipActive,
  onOpen,
  onClose,
}: PipLauncherProps) {
  const [isElectron, setIsElectron] = useState(false);
  const [overlayActive, setOverlayActive] = useState(false);

  useEffect(() => {
    setIsElectron(!!window.electronAPI);
  }, []);

  // Listen for overlay-closed event from Electron main process
  useEffect(() => {
    if (!isElectron) return;
    const cleanup = window.electronAPI!.onOverlayClosed(() => {
      setOverlayActive(false);
    });
    return cleanup;
  }, [isElectron]);

  const handleElectronOpen = useCallback(() => {
    window.electronAPI!.openOverlay();
    setOverlayActive(true);
  }, []);

  const handleElectronClose = useCallback(() => {
    window.electronAPI!.closeOverlay();
    setOverlayActive(false);
  }, []);

  // ── Electron mode ──
  if (isElectron) {
    if (overlayActive) {
      return (
        <button className="btn btn-danger" onClick={handleElectronClose}>
          Unfloat
        </button>
      );
    }
    return (
      <button className="btn btn-primary" onClick={handleElectronOpen}>
        Float (Transparent)
      </button>
    );
  }

  // ── Browser mode (existing PiP behavior) ──
  if (!isSupported) {
    return <span className="text-yellow-500 text-xs">PiP not supported</span>;
  }

  if (isPipActive) {
    return (
      <button className="btn btn-danger" onClick={onClose}>
        Unfloat
      </button>
    );
  }

  return (
    <button className="btn btn-primary" onClick={onOpen}>
      Float
    </button>
  );
}
