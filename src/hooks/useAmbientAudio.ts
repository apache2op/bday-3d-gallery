import { useCallback, useEffect, useRef, useState } from "react";
import type { MuseumContent } from "../content";
import { assetUrl } from "../utils/assets";

export interface AmbientAudioControls {
  available: boolean;
  playing: boolean;
  toggle: () => void;
  /** Called directly from the Enter tap, before navigation, to satisfy autoplay rules. */
  enable: () => void;
  /** Lower/pause the ambient track while a video message or lightbox video plays. */
  pauseForMedia: () => void;
  resumeAfterMedia: () => void;
}

/**
 * A tiny ambient-audio controller. No audio is created or requested until the
 * visitor taps Enter (or turns sound on manually), so nothing autoplays.
 */
export function useAmbientAudio(
  audioConfig: MuseumContent["audio"],
): AmbientAudioControls {
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(Boolean(audioConfig.ambientSrc));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wantedRef = useRef(false);
  const mediaPauseRef = useRef(false);
  const src = audioConfig.ambientSrc;

  const ensureAudio = useCallback((): HTMLAudioElement | null => {
    if (!src) return null;
    if (audioRef.current) return audioRef.current;

    const element = new Audio(assetUrl(src));
    element.loop = true;
    element.volume = 0.26;
    element.preload = "auto";
    element.addEventListener("play", () => setPlaying(true));
    element.addEventListener("pause", () => setPlaying(false));
    element.addEventListener("error", () => {
      setAvailable(false);
      setPlaying(false);
    });
    audioRef.current = element;
    return element;
  }, [src]);

  const play = useCallback(() => {
    if (!src) return;
    const element = ensureAudio();
    if (!element) return;
    wantedRef.current = true;
    const promise = element.play();
    if (promise) {
      promise.catch(() => {
        // Some browsers still refuse after a gesture (e.g. strict private mode).
        // Keep the control available so she can try once more explicitly.
        setPlaying(false);
      });
    }
  }, [ensureAudio, src]);

  const enable = useCallback(() => {
    if (!src) return;
    play();
  }, [play, src]);

  const toggle = useCallback(() => {
    if (!src) return;
    if (playing) {
      wantedRef.current = false;
      audioRef.current?.pause();
    } else {
      play();
    }
  }, [play, playing, src]);

  const pauseForMedia = useCallback(() => {
    const element = audioRef.current;
    if (!element || element.paused) return;
    mediaPauseRef.current = true;
    element.pause();
  }, []);

  const resumeAfterMedia = useCallback(() => {
    if (!mediaPauseRef.current) return;
    mediaPauseRef.current = false;
    if (wantedRef.current) play();
  }, [play]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.src = "";
      audioRef.current = null;
    };
  }, []);

  return {
    available,
    playing,
    toggle,
    enable,
    pauseForMedia,
    resumeAfterMedia,
  };
}
