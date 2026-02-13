'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import Teleprompter from '@/components/Teleprompter';

export default function OverlayPage() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isLocked, setIsLocked] = useState(false);

  // Make page background fully transparent so Electron window shows through
  useEffect(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    return () => {
      document.documentElement.style.background = '';
      document.body.style.background = '';
    };
  }, []);

  // Listen for lock state changes from main process (global shortcut or main window toggle)
  useEffect(() => {
    if (!window.electronAPI) return;
    const cleanup = window.electronAPI.onOverlayLockChanged((locked) => {
      setIsLocked(locked);
    });
    return cleanup;
  }, []);

  // Toggle from overlay UI (only works when unlocked / interactive)
  const handleLock = useCallback(() => {
    window.electronAPI?.setOverlayClickThrough(true);
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col">
      {/* Drag handle — grab here to move the overlay */}
      <div
        style={{
          WebkitAppRegion: 'drag',
          height: '18px',
          cursor: 'grab',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          background: isLocked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.1)',
          borderRadius: '6px 6px 0 0',
          gap: '8px',
        } as React.CSSProperties}
      >
        {/* Grip dots */}
        <div style={{ width: '40px', height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.3)' }} />

        {/* Lock button — only clickable when unlocked */}
        {!isLocked && (
          <button
            onClick={handleLock}
            title="Lock overlay (click-through) — unlock with Cmd+Shift+L"
            style={{
              WebkitAppRegion: 'no-drag',
              background: 'rgba(255, 255, 255, 0.2)',
              border: 'none',
              borderRadius: '3px',
              color: 'white',
              fontSize: '10px',
              padding: '1px 6px',
              cursor: 'pointer',
              lineHeight: '14px',
            } as React.CSSProperties}
          >
            Lock
          </button>
        )}

        {isLocked && (
          <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.5)' }}>
            Cmd+Shift+L to unlock
          </span>
        )}
      </div>

      <div className="flex-1 min-h-0">
        <Teleprompter wrapperRef={wrapperRef} />
      </div>
    </div>
  );
}
