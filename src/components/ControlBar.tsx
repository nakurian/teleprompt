'use client';

import { useEffect } from 'react';
import { useTeleprompterStore } from '@/stores/teleprompterStore';

interface ControlBarProps {
  onReset: () => void;
  children?: React.ReactNode;
}

export default function ControlBar({ onReset, children }: ControlBarProps) {
  const {
    isPlaying,
    speed,
    fontSize,
    bgOpacity,
    isEditMode,
    togglePlay,
    setIsPlaying,
    setSpeed,
    setFontSize,
    setBgOpacity,
    toggleEditMode,
  } = useTeleprompterStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'textarea' || tag === 'input') return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSpeed(Math.min(10, speed + 1));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSpeed(Math.max(1, speed - 1));
          break;
        case '+':
        case '=':
          e.preventDefault();
          setFontSize(Math.min(64, fontSize + 2));
          break;
        case '-':
          e.preventDefault();
          setFontSize(Math.max(18, fontSize - 2));
          break;
        case 'Escape':
          setIsPlaying(false);
          onReset();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [speed, fontSize, togglePlay, setSpeed, setFontSize, setIsPlaying, onReset]);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 p-3 px-5 bg-[#1a1a1a]/90 backdrop-blur-sm border border-gray-700 rounded-xl flex-wrap justify-center shadow-2xl z-50">
      <button className="btn btn-primary" onClick={togglePlay}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>

      <div>
        <label className="text-xs text-gray-400">Speed</label>
        <div className="flex items-center gap-1">
          <input
            type="range"
            className="w-24"
            min={1}
            max={10}
            step={1}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
          <span className="text-xs text-gray-300 w-8">{speed}</span>
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-400">Size</label>
        <div className="flex items-center gap-1">
          <input
            type="range"
            className="w-24"
            min={18}
            max={64}
            step={2}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
          />
          <span className="text-xs text-gray-300 w-8">{fontSize}px</span>
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-400">BG</label>
        <div className="flex items-center gap-1">
          <input
            type="range"
            className="w-24"
            min={0.3}
            max={1.0}
            step={0.05}
            value={bgOpacity}
            onChange={(e) => setBgOpacity(Number(e.target.value))}
          />
          <span className="text-xs text-gray-300 w-8">
            {Math.round(bgOpacity * 100)}%
          </span>
        </div>
      </div>

      <button
        className="btn btn-secondary"
        onClick={() => {
          setIsPlaying(false);
          onReset();
        }}
      >
        Reset
      </button>

      <button className="btn btn-secondary" onClick={toggleEditMode}>
        {isEditMode ? 'Prompter' : 'Edit'}
      </button>

      {children}
    </div>
  );
}
