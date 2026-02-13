'use client';

import { useRef, useCallback } from 'react';
import { useTeleprompterStore } from '@/stores/teleprompterStore';
import { usePictureInPicture } from '@/hooks/usePictureInPicture';
import TextEditor from '@/components/TextEditor';
import Teleprompter from '@/components/Teleprompter';
import ControlBar from '@/components/ControlBar';
import PipLauncher from '@/components/PipLauncher';

export default function Home() {
  const { isEditMode } = useTeleprompterStore();
  const teleprompterWrapperRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<(() => void) | null>(null);

  const { isSupported, isPipActive, openPip, closePip } =
    usePictureInPicture(teleprompterWrapperRef);

  const handleReset = useCallback(() => {
    resetRef.current?.();
  }, []);

  return (
    <div className="flex flex-col h-screen">
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden p-4 pb-24 gap-4">
        {/* Show editor when in edit mode OR when PiP is active (teleprompter is floating) */}
        {(isEditMode || isPipActive) && <TextEditor />}

        {/* Teleprompter — always rendered for PiP, but hidden when in edit mode and not in PiP */}
        <div
          className={`flex-1 min-h-0 ${
            isEditMode && !isPipActive ? 'hidden' : ''
          }`}
        >
          <Teleprompter
            wrapperRef={teleprompterWrapperRef}
            onResetRef={resetRef}
          />
        </div>
      </div>

      {/* Control bar — always in main page */}
      <ControlBar onReset={handleReset}>
        <PipLauncher
          isSupported={isSupported}
          isPipActive={isPipActive}
          onOpen={openPip}
          onClose={closePip}
        />
      </ControlBar>
    </div>
  );
}
