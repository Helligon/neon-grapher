import { useRef, useEffect, useCallback } from 'react';

export function useAnimationLoop(
  callback: (deltaTime: number) => void,
  isPlaying: boolean,
) {
  const rafId = useRef<number>(0);
  const lastTime = useRef<number>(0);
  const callbackRef = useRef(callback);

  callbackRef.current = callback;

  const loop = useCallback((time: number) => {
    if (lastTime.current === 0) {
      lastTime.current = time;
    }
    const delta = (time - lastTime.current) / 1000;
    lastTime.current = time;
    callbackRef.current(Math.min(delta, 0.1)); // cap to avoid jumps
    rafId.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      lastTime.current = 0;
      rafId.current = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(rafId.current);
    }
    return () => cancelAnimationFrame(rafId.current);
  }, [isPlaying, loop]);
}
