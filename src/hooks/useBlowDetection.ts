import { useCallback, useEffect, useRef, useState } from "react";
import { clamp } from "../utils/assets";

export type MicStatus =
  | "idle"
  | "requesting"
  | "listening"
  | "denied"
  | "unsupported"
  | "error";

export interface BlowDetectorControls {
  status: MicStatus;
  level: number;
  message: string | null;
  start: () => void;
  stop: () => void;
}

const BLOW_RMS_THRESHOLD = 0.11;
const REQUIRED_BLOW_MS = 320;

/**
 * Requests the microphone only when start() is called from a tap, then watches
 * for a sustained breath. The RMS threshold is deliberately lenient because
 * phone microphones vary a lot; adjust BLOW_RMS_THRESHOLD if needed.
 */
export function useBlowDetection(onBlow: () => void): BlowDetectorControls {
  const [status, setStatus] = useState<MicStatus>("idle");
  const [level, setLevel] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const listeningRef = useRef(false);
  const startingRef = useRef(false);
  const mountedRef = useRef(true);
  const onBlowRef = useRef(onBlow);
  onBlowRef.current = onBlow;

  const supported =
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    window.isSecureContext;

  const teardown = useCallback(() => {
    listeningRef.current = false;
    startingRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    analyserRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    const context = contextRef.current;
    contextRef.current = null;
    if (context && context.state !== "closed") {
      void context.close().catch(() => {
        /* Safari sometimes rejects close while already closing. */
      });
    }
    if (mountedRef.current) setLevel(0);
  }, []);

  const stop = useCallback(() => {
    teardown();
    if (mountedRef.current) {
      setStatus("idle");
      setMessage(null);
    }
  }, [teardown]);

  const start = useCallback(async () => {
    if (startingRef.current || listeningRef.current) return;
    if (!supported) {
      setStatus("unsupported");
      setMessage("This browser can't use the microphone here. You can still hold the button.");
      return;
    }

    startingRef.current = true;
    setStatus("requesting");
    setMessage("Waiting for your microphone…");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const AudioContextClass =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (!AudioContextClass) {
        stream.getTracks().forEach((track) => track.stop());
        setStatus("unsupported");
        setMessage("This browser can't read microphone levels. Use the hold button below.");
        startingRef.current = false;
        return;
      }

      const context = new AudioContextClass();
      await context.resume().catch(() => undefined);
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.55;
      source.connect(analyser);

      streamRef.current = stream;
      contextRef.current = context;
      analyserRef.current = analyser;
      listeningRef.current = true;
      startingRef.current = false;
      setStatus("listening");
      setMessage("Listening… blow gently toward your phone.");

      const data = new Uint8Array(analyser.fftSize);
      let blowStartedAt: number | null = null;
      let lastLevelPaint = 0;

      const listen = () => {
        if (!mountedRef.current || !listeningRef.current) return;
        const activeAnalyser = analyserRef.current;
        if (!activeAnalyser) return;

        activeAnalyser.getByteTimeDomainData(data);
        let sumSquares = 0;
        for (let i = 0; i < data.length; i += 1) {
          const value = (data[i] - 128) / 128;
          sumSquares += value * value;
        }
        const rms = Math.sqrt(sumSquares / data.length);
        const now = performance.now();

        if (now - lastLevelPaint > 80) {
          lastLevelPaint = now;
          if (mountedRef.current) setLevel(clamp(rms * 4.8, 0.02, 1));
        }

        if (rms > BLOW_RMS_THRESHOLD) {
          blowStartedAt ??= now;
          if (now - blowStartedAt >= REQUIRED_BLOW_MS) {
            teardown();
            if (mountedRef.current) {
              setStatus("idle");
              setMessage("Wish made.");
              onBlowRef.current();
            }
            return;
          }
        } else if (blowStartedAt !== null) {
          // Allow a short natural pause in the breath, but don't let a one-off
          // loud noise count as a wish.
          if (now - blowStartedAt > REQUIRED_BLOW_MS + 160) blowStartedAt = null;
        }

        rafRef.current = requestAnimationFrame(listen);
      };

      rafRef.current = requestAnimationFrame(listen);
    } catch (error) {
      teardown();
      if (!mountedRef.current) return;
      const name = error instanceof DOMException ? error.name : "Error";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setStatus("denied");
        setMessage("No microphone access — no problem. Hold the button to make your wish.");
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setStatus("unsupported");
        setMessage("No microphone found. The hold button works just as well.");
      } else {
        setStatus("error");
        setMessage("The microphone couldn't start. You can still hold the button.");
      }
    }
  }, [supported, teardown]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      teardown();
    };
  }, [teardown]);

  return {
    status,
    level,
    message,
    start: () => void start(),
    stop,
  };
}
