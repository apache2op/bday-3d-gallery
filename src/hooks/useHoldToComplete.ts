import { useCallback, useEffect, useRef, useState } from "react";
import { clamp } from "../utils/assets";

export interface HoldToCompleteControls {
  progress: number;
  holding: boolean;
  start: () => void;
  cancel: () => void;
}

/**
 * Progress-based hold interaction used for the microphone fallback. Works with
 * mouse, touch and keyboard (Space/Enter held on the button).
 */
export function useHoldToComplete(
  durationMs: number,
  disabled: boolean,
  onComplete: () => void,
): HoldToCompleteControls {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const completeRef = useRef(onComplete);
  const disabledRef = useRef(disabled);
  completeRef.current = onComplete;
  disabledRef.current = disabled;

  const clearLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startTimeRef.current = null;
  }, []);

  const cancel = useCallback(() => {
    clearLoop();
    setHolding(false);
    setProgress(0);
  }, [clearLoop]);

  const start = useCallback(() => {
    if (disabledRef.current || startTimeRef.current !== null) return;
    setHolding(true);
    setProgress(0);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const started = startTimeRef.current;
      if (started === null) return;
      const nextProgress = clamp((now - started) / durationMs, 0, 1);
      setProgress(nextProgress);
      if (nextProgress >= 1) {
        clearLoop();
        setHolding(false);
        completeRef.current();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [clearLoop, durationMs]);

  // Release outside the button also cancels a hold.
  useEffect(() => {
    if (!holding) return;
    const release = () => cancel();
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [cancel, holding]);

  useEffect(() => {
    return () => {
      clearLoop();
    };
  }, [clearLoop]);

  return { progress, holding, start, cancel };
}
