import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { museumContent } from "../content";
import type { AmbientAudioControls } from "../hooks/useAmbientAudio";
import { clamp, padNumber } from "../utils/assets";
import { FINALE_STEP } from "../utils/layout";
import { Confetti } from "./Confetti";
import { ExhibitPlaque } from "./ExhibitPlaque";
import { FinaleDecor } from "./FinaleDecor";
import { FinalePanel } from "./FinalePanel";
import { FinalReveal } from "./FinalReveal";
import { GalleryHUD } from "./GalleryHUD";
import { Lightbox } from "./Lightbox";
import { MuseumScene } from "./MuseumScene";

interface GalleryExperienceProps {
  audio: AmbientAudioControls;
}

interface GestureStart {
  x: number;
  y: number;
  time: number;
  pointerId: number;
}

/**
 * The 3D experience shell: navigation, DOM captions, lightbox, cake controls
 * and final reveal. Keeping this UI outside the Canvas means every word is
 * selectable, zoomable and available to assistive technology.
 */
export function GalleryExperience({ audio }: GalleryExperienceProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [candlesOut, setCandlesOut] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);
  const [showHint, setShowHint] = useState(true);
  const [replayFlash, setReplayFlash] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(activeIndex);
  const candlesOutRef = useRef(candlesOut);
  const gestureStart = useRef<GestureStart | null>(null);
  const wheelLock = useRef(0);
  const revealTimer = useRef<number | null>(null);
  const confettiTimer = useRef<number | null>(null);
  const hintTimer = useRef<number | null>(null);
  const flashTimer = useRef<number | null>(null);

  activeIndexRef.current = activeIndex;
  candlesOutRef.current = candlesOut;

  const { pauseForMedia, resumeAfterMedia } = audio;

  const total = museumContent.memories.length;

  const navigate = useCallback((direction: -1 | 1) => {
    setActiveIndex((current) => {
      if (current >= FINALE_STEP) return current;
      return clamp(current + direction, 0, FINALE_STEP);
    });
    setShowHint(false);
  }, []);

  const goToWishRoom = useCallback(() => {
    setActiveIndex(FINALE_STEP);
    setShowHint(false);
  }, []);

  const openMemory = useCallback((index: number) => {
    setLightboxIndex(index);
    setShowHint(false);
  }, []);

  const handleVideoAudibleChange = useCallback(
    (audible: boolean) => {
      if (audible) pauseForMedia();
      else resumeAfterMedia();
    },
    [pauseForMedia, resumeAfterMedia],
  );

  const openReveal = useCallback(() => {
    if (revealTimer.current !== null) {
      window.clearTimeout(revealTimer.current);
      revealTimer.current = null;
    }
    setShowReveal(true);
    pauseForMedia();
  }, [pauseForMedia]);

  const closeReveal = useCallback(() => {
    setShowReveal(false);
    resumeAfterMedia();
  }, [resumeAfterMedia]);

  const handleWishComplete = useCallback(() => {
    if (candlesOutRef.current) return;
    candlesOutRef.current = true;
    setCandlesOut(true);
    setConfettiActive(true);
    revealTimer.current = window.setTimeout(() => {
      setShowReveal(true);
      pauseForMedia();
    }, 3200);
    confettiTimer.current = window.setTimeout(() => setConfettiActive(false), 9200);
  }, [pauseForMedia]);

  const handleMicActiveChange = useCallback(
    (active: boolean) => {
      if (active) pauseForMedia();
      else resumeAfterMedia();
    },
    [pauseForMedia, resumeAfterMedia],
  );

  const replay = useCallback(() => {
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    if (confettiTimer.current !== null) window.clearTimeout(confettiTimer.current);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    setShowReveal(false);
    setCandlesOut(false);
    candlesOutRef.current = false;
    setConfettiActive(false);
    setLightboxIndex(null);
    setActiveIndex(0);
    setSceneKey((key) => key + 1);
    setReplayFlash(true);
    resumeAfterMedia();
    flashTimer.current = window.setTimeout(() => setReplayFlash(false), 900);
  }, [resumeAfterMedia]);

  const backToGallery = useCallback(() => {
    setActiveIndex(Math.max(0, total - 1));
  }, [total]);

  /* Intro hint auto-hides */
  useEffect(() => {
    hintTimer.current = window.setTimeout(() => setShowHint(false), 7500);
    return () => {
      if (hintTimer.current !== null) window.clearTimeout(hintTimer.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
      if (confettiTimer.current !== null) window.clearTimeout(confettiTimer.current);
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    };
  }, []);

  /* Wheel / trackpad: one deliberate exhibit at a time. */
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const onWheel = (event: WheelEvent) => {
      if (lightboxIndex !== null || showReveal) return;
      if (activeIndexRef.current >= FINALE_STEP) return;
      if (event.ctrlKey || event.metaKey) return;
      const dominantDelta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(dominantDelta) < 3) return;
      event.preventDefault();
      const now = performance.now();
      if (now - wheelLock.current < 620) return;
      wheelLock.current = now;
      navigate(dominantDelta > 0 ? 1 : -1);
    };

    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [lightboxIndex, navigate, showReveal]);

  /* Arrow-key navigation. Controls and form fields keep their native keys. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (lightboxIndex !== null || showReveal) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          'input, textarea, select, video, iframe, [contenteditable="true"]',
        )
      ) {
        return;
      }
      if (activeIndexRef.current >= FINALE_STEP) return;

      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        navigate(-1);
      } else if (
        event.key === "ArrowRight" ||
        event.key === "ArrowDown" ||
        event.key === "PageDown"
      ) {
        event.preventDefault();
        navigate(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, navigate, showReveal]);

  /* Drag and swipe. 3D clicks stay untouched; a real drag becomes navigation. */
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (lightboxIndex !== null || showReveal) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, textarea, select, video, iframe, [data-no-gesture="true"]',
      )
    ) {
      return;
    }
    gestureStart.current = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      pointerId: event.pointerId,
    };
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = gestureStart.current;
    gestureStart.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    if (activeIndexRef.current >= FINALE_STEP) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const elapsed = performance.now() - start.time;
    if (elapsed > 900 || Math.max(Math.abs(dx), Math.abs(dy)) < 48) return;

    if (Math.abs(dx) >= Math.abs(dy)) navigate(dx < 0 ? 1 : -1);
    else navigate(dy < 0 ? 1 : -1);
  };

  const activeMemory =
    activeIndex < total ? museumContent.memories[activeIndex] : null;

  return (
    <div
      className="gallery-experience"
      ref={rootRef}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        gestureStart.current = null;
      }}
    >
      <MuseumScene
        key={sceneKey}
        activeIndex={activeIndex}
        candlesOut={candlesOut}
        paused={lightboxIndex !== null || showReveal}
        onOpenMemory={openMemory}
      />

      <div className="gallery-atmosphere" aria-hidden="true">
        <span className="gallery-atmosphere__bokeh gallery-atmosphere__bokeh--one" />
        <span className="gallery-atmosphere__bokeh gallery-atmosphere__bokeh--two" />
        <span className="gallery-atmosphere__bokeh gallery-atmosphere__bokeh--three" />
        <span className="gallery-atmosphere__petal gallery-atmosphere__petal--one" />
        <span className="gallery-atmosphere__petal gallery-atmosphere__petal--two" />
        <span className="gallery-atmosphere__petal gallery-atmosphere__petal--three" />
        <span className="gallery-atmosphere__petal gallery-atmosphere__petal--four" />
        <span className="gallery-atmosphere__vignette" />
        <span className="gallery-atmosphere__grain" />
      </div>

      <div className="gallery-camera-shade" aria-hidden="true" />

      <GalleryHUD
        name={museumContent.birthdayName}
        activeIndex={activeIndex}
        total={total}
        audio={audio}
      />

      <main className="gallery-main">
        <h1 className="sr-only">
          The Museum of Us — {museumContent.birthdayName}’s 20th birthday
        </h1>

        {showHint && activeIndex < FINALE_STEP && lightboxIndex === null ? (
          <div className="gallery-hint" role="note">
            <span className="gallery-hint__line" aria-hidden="true" />
            Scroll, swipe or use the arrows to wander
            <span className="gallery-hint__line" aria-hidden="true" />
          </div>
        ) : null}

        {activeMemory ? (
          <div className="gallery-caption-layer">
            <ExhibitPlaque
              key={activeMemory.id}
              memory={activeMemory}
              index={activeIndex}
              total={total}
              onOpen={openMemory}
              onPrev={() => navigate(-1)}
              onNext={() => (activeIndex === total - 1 ? goToWishRoom() : navigate(1))}
            />
          </div>
        ) : (
          <>
            <FinaleDecor />
            <div className="finale-caption-layer">
              <FinalePanel
                name={museumContent.birthdayName}
                candlesOut={candlesOut}
                onWishComplete={handleWishComplete}
                onOpenReveal={openReveal}
                onBack={backToGallery}
                onMicActiveChange={handleMicActiveChange}
              />
            </div>
          </>
        )}
      </main>

      {confettiActive ? <Confetti /> : null}
      {replayFlash ? <div className="replay-flash" aria-hidden="true" /> : null}

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {activeMemory
          ? `Exhibit ${padNumber(activeIndex + 1)} of ${total}. ${activeMemory.caption}${activeMemory.date ? `. ${activeMemory.date}` : ""}`
          : "The final room. Make a wish, then blow out the twenty candles."}
      </div>

      {lightboxIndex !== null ? (
        <Lightbox
          key={museumContent.memories[lightboxIndex].id}
          memory={museumContent.memories[lightboxIndex]}
          index={lightboxIndex}
          total={total}
          onClose={() => setLightboxIndex(null)}
          onVideoAudibleChange={handleVideoAudibleChange}
        />
      ) : null}

      {showReveal ? (
        <FinalReveal onReplay={replay} onClose={closeReveal} />
      ) : null}
    </div>
  );
}
