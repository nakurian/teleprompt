import { useCallback, useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    documentPictureInPicture?: {
      requestWindow(options?: {
        width?: number;
        height?: number;
      }): Promise<Window>;
    };
  }
}

export function usePictureInPicture(
  ref: React.RefObject<HTMLElement | null>
) {
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [isPipActive, setIsPipActive] = useState(false);
  const originalParentRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setIsSupported('documentPictureInPicture' in window);
  }, []);

  const openPip = useCallback(async () => {
    const element = ref.current;
    if (!element || !window.documentPictureInPicture) return;

    originalParentRef.current = element.parentElement;

    const pipWin = await window.documentPictureInPicture.requestWindow({
      width: 800,
      height: 180,
    });

    // Copy stylesheets from parent document
    Array.from(document.styleSheets).forEach((styleSheet) => {
      try {
        const cssRules = Array.from(styleSheet.cssRules)
          .map((rule) => rule.cssText)
          .join('');
        const style = pipWin.document.createElement('style');
        style.textContent = cssRules;
        pipWin.document.head.appendChild(style);
      } catch (e) {
        const link = pipWin.document.createElement('link');
        link.rel = 'stylesheet';
        link.href = styleSheet.href!;
        pipWin.document.head.appendChild(link);
      }
    });

    pipWin.document.body.classList.add('pip-body');
    pipWin.document.body.appendChild(element);

    pipWin.addEventListener('pagehide', () => {
      if (originalParentRef.current && ref.current) {
        originalParentRef.current.appendChild(ref.current);
      }
      setPipWindow(null);
      setIsPipActive(false);
    });

    setPipWindow(pipWin);
    setIsPipActive(true);
  }, [ref]);

  const closePip = useCallback(() => {
    if (pipWindow) {
      pipWindow.close();
    }
  }, [pipWindow]);

  return { pipWindow, isSupported, isPipActive, openPip, closePip };
}
