'use client';

import React, { useEffect, useRef } from 'react';
import { useTeleprompterStore } from '@/stores/teleprompterStore';
import { useAutoScroll } from '@/hooks/useAutoScroll';

interface TeleprompterProps {
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  onScrollProgress?: (progress: number) => void;
  onResetRef?: React.MutableRefObject<(() => void) | null>;
}

export default function Teleprompter({
  wrapperRef,
  onScrollProgress,
  onResetRef,
}: TeleprompterProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { fontSize, speed, isPlaying, text, bgOpacity, setIsPlaying } =
    useTeleprompterStore();

  const { scrollProgress, reset } = useAutoScroll({
    containerRef: scrollRef,
    isPlaying,
    speed,
    onEnd: () => setIsPlaying(false),
  });

  useEffect(() => {
    if (onResetRef) {
      onResetRef.current = reset;
    }
  }, [onResetRef, reset]);

  useEffect(() => {
    onScrollProgress?.(scrollProgress);
  }, [scrollProgress, onScrollProgress]);

  return (
    <div ref={wrapperRef} className="h-full">
      <div
        className="teleprompter-container"
        ref={scrollRef}
        style={{
          background: `rgba(0, 0, 0, ${bgOpacity})`,
          height: '100%',
          width: '100%',
          overflow: 'auto',
        }}
      >
        <div className="reading-guideline" />
        <div style={{ paddingTop: '50vh', paddingBottom: '50vh' }}>
          <div
            style={{
              fontSize: `${fontSize}px`,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              lineHeight: 1.8,
              color: 'white',
              textAlign: 'center',
              padding: '0 2rem',
            }}
          >
            {text || 'Enter your script in the editor...'}
          </div>
        </div>
      </div>
    </div>
  );
}
