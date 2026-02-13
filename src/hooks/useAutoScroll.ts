import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAutoScrollOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isPlaying: boolean;
  speed: number;
  onEnd?: () => void;
}

export function useAutoScroll({
  containerRef,
  isPlaying,
  speed,
  onEnd,
}: UseAutoScrollOptions) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const rafRef = useRef<number>(0);
  const accumulatorRef = useRef(0);

  const speedRef = useRef(speed);
  speedRef.current = speed;

  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    const container = containerRef.current;
    if (!isPlaying || !container) return;

    // Reset accumulator when starting
    accumulatorRef.current = 0;

    const step = () => {
      const maxScroll = container.scrollHeight - container.clientHeight;

      if (maxScroll <= 0) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      // Map speed 1-10 to 0.15-3.0 px/frame
      const pxPerFrame = 0.15 + ((speedRef.current - 1) / 9) * 2.85;

      // Accumulate fractional pixels — only apply whole pixels to scrollTop
      accumulatorRef.current += pxPerFrame;
      if (accumulatorRef.current >= 1) {
        const whole = Math.floor(accumulatorRef.current);
        container.scrollTop += whole;
        accumulatorRef.current -= whole;
      }

      const progress = (container.scrollTop / maxScroll) * 100;
      setScrollProgress(Math.min(progress, 100));

      if (container.scrollTop >= maxScroll) {
        onEndRef.current?.();
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef, isPlaying]);

  const reset = useCallback(() => {
    const container = containerRef.current;
    if (container) {
      container.scrollTop = 0;
      setScrollProgress(0);
      accumulatorRef.current = 0;
    }
  }, [containerRef]);

  return { scrollProgress, reset };
}
