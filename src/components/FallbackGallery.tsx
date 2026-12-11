import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { creator, museumContent } from "../content";
import type { AmbientAudioControls } from "../hooks/useAmbientAudio";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { assetUrl, padNumber } from "../utils/assets";
import { Confetti } from "./Confetti";
import { PinkBlossom } from "./Decorations";
import { FinalReveal } from "./FinalReveal";
import { FinalePanel } from "./FinalePanel";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  HeartIcon,
  PlayIcon,
} from "./Icons";
import { Lightbox } from "./Lightbox";
import { SoundToggle } from "./SoundToggle";

interface FallbackGalleryProps {
  audio: AmbientAudioControls;
  reason: "reduced-motion" | "no-webgl";
}

/** A CSS birthday cake with exactly 20 visible candles. */
function FallbackCake({ out }: { out: boolean }) {
  const candles = Array.from({ length: 20 }, (_, index) => {
    const isOuter = index < 12;
    const ringIndex = isOuter ? index : index - 12;
    const count = isOuter ? 12 : 8;
    const angle = (ringIndex / count) * Math.PI * 2 + (isOuter ? 0.18 : 0.6);
    const left = 50 + Math.cos(angle) * (isOuter ? 25 : 14.5);
    const lift = Math.sin(angle) * (isOuter ? 7 : 4);
    return {
      left,
      bottom: (isOuter ? 2 : 20) + lift,
      height: 30 + ((index * 7) % 9),
      delay: (index % 7) * 0.16,
      color: ["#eedfc3", "#d5a194", "#c9a565"][index % 3],
      z: isOuter ? 2 : 3,
    };
  });

  return (
    <div className={`fallback-cake ${out ? "is-out" : ""}`} role="img" aria-label="A stylised two-tier birthday cake with 20 candles">
      <div className="fallback-cake__candles" aria-hidden="true">
        {candles.map((candle, index) => (
          <span
            className="css-candle"
            key={index}
            style={
              {
                left: `${candle.left}%`,
                bottom: `${candle.bottom}px`,
                height: `${candle.height}px`,
                background: candle.color,
                zIndex: candle.z,
                "--candle-delay": `${candle.delay}s`,
              } as CSSProperties
            }
          >
            <span className="css-candle__flame" />
            <span className="css-candle__smoke" />
          </span>
        ))}
      </div>
      <div className="fallback-cake__stand" aria-hidden="true" />
      <div className="fallback-cake__tier fallback-cake__tier--bottom" aria-hidden="true">
        <span className="fallback-cake__drip fallback-cake__drip--one" />
        <span className="fallback-cake__drip fallback-cake__drip--two" />
        <span className="fallback-cake__drip fallback-cake__drip--three" />
        <span className="fallback-cake__drip fallback-cake__drip--four" />
        <span className="fallback-cake__plaque">20</span>
      </div>
      <div className="fallback-cake__tier fallback-cake__tier--top" aria-hidden="true">
        <span className="fallback-cake__top-light" />
      </div>
      <span className="fallback-cake__glow" aria-hidden="true" />
      <span className="fallback-cake__plate" aria-hidden="true" />
    </div>
  );
}

/**
 * The accessible 2D museum. Used for `prefers-reduced-motion: reduce` and when
 * WebGL is unavailable. It still includes all 20 memories, the cake, mic /
 * hold interaction and the final letter.
 */
export function FallbackGallery({ audio, reason }: FallbackGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [candlesOut, setCandlesOut] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const revealTimer = useRef<number | null>(null);
  const confettiTimer = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const total = museumContent.memories.length;
  const { pauseForMedia, resumeAfterMedia } = audio;

  useEffect(() => {
    return () => {
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
      if (confettiTimer.current !== null) window.clearTimeout(confettiTimer.current);
    };
  }, []);

  const openReveal = useCallback(() => {
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    setShowReveal(true);
    pauseForMedia();
  }, [pauseForMedia]);

  const closeReveal = useCallback(() => {
    setShowReveal(false);
    resumeAfterMedia();
  }, [resumeAfterMedia]);

  const handleWishComplete = useCallback(() => {
    setCandlesOut((current) => (current ? current : true));
    setConfettiActive(true);
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    revealTimer.current = window.setTimeout(() => {
      setShowReveal(true);
      pauseForMedia();
    }, 3200);
    if (confettiTimer.current !== null) window.clearTimeout(confettiTimer.current);
    confettiTimer.current = window.setTimeout(() => setConfettiActive(false), 9200);
  }, [pauseForMedia]);

  const handleVideoAudibleChange = useCallback(
    (audible: boolean) => {
      if (audible) pauseForMedia();
      else resumeAfterMedia();
    },
    [pauseForMedia, resumeAfterMedia],
  );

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
    setShowReveal(false);
    setLightboxIndex(null);
    setCandlesOut(false);
    setConfettiActive(false);
    resumeAfterMedia();
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }, [reducedMotion, resumeAfterMedia]);

  const scrollToExhibits = () => {
    document.getElementById("fallback-exhibits")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const scrollToFinale = () => {
    document.getElementById("fallback-finale")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="fallback-gallery">
      <a className="skip-link" href="#fallback-exhibits">
        Skip to the exhibits
      </a>

      <header className="fallback-header">
        <div className="fallback-header__brand">
          <span className="fallback-header__crest" aria-hidden="true">
            <HeartIcon />
          </span>
          <span>
            <strong>{museumContent.birthdayName}’s</strong>
            <span>museum of us</span>
          </span>
        </div>
        <span className="fallback-header__mode">
          {reason === "reduced-motion" ? "Calm mode" : "2D edition"}
        </span>
        <SoundToggle audio={audio} tone="light" label={false} />
      </header>

      <main>
        <section className="fallback-hero" aria-labelledby="fallback-title">
          <div className="fallback-hero__ornament" aria-hidden="true">
            <span />
            <HeartIcon />
            <span />
          </div>
          <PinkBlossom className="fallback-hero__blossom fallback-hero__blossom--one" />
          <PinkBlossom className="fallback-hero__blossom fallback-hero__blossom--two" />
          <p className="eyebrow">A gentler version of the museum</p>
          <h1 id="fallback-title">
            A little museum for <em>{museumContent.birthdayName}’s 20th</em>
          </h1>
          <p className="fallback-hero__subtitle">{museumContent.introSubtitle}</p>
          <p className="fallback-hero__note">
            {reason === "reduced-motion"
              ? "Reduced motion is on, so every memory is laid out as a quiet, scrollable gallery. Nothing is missing."
              : "Your browser isn’t showing the 3D wing today, so here is the whole museum in a softer light. Every memory is still here."}
          </p>
          <button type="button" className="fallback-hero__jump" onClick={scrollToExhibits}>
            Begin with memory one
            <ArrowRightIcon aria-hidden="true" />
          </button>
        </section>

        <section
          className="fallback-gallery-section"
          id="fallback-exhibits"
          aria-labelledby="fallback-exhibits-title"
        >
          <header className="fallback-section-heading">
            <p className="eyebrow">The permanent collection</p>
            <h2 id="fallback-exhibits-title">Twenty moments, in the order they found me.</h2>
            <p>
              Every frame below opens a closer look. Take your time — this museum
              isn’t going anywhere.
            </p>
          </header>

          <div className="fallback-grid">
            {museumContent.memories.map((memory, index) => {
              const mediaSrc =
                memory.type === "image" ? memory.src : memory.poster ?? memory.src;
              return (
                <article className="fallback-card" key={memory.id}>
                  <div className="fallback-card__topline">
                    <span>Exhibit {padNumber(index + 1)}</span>
                    <span>{memory.date ?? "A memory of us"}</span>
                  </div>
                  <button
                    type="button"
                    className="fallback-card__media"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`Open exhibit ${index + 1}: ${memory.caption}. ${
                      memory.type === "video" ? "Moving memory" : "Look closer"
                    }.`}
                  >
                    <img
                      src={assetUrl(mediaSrc)}
                      alt={memory.alt}
                      loading={index < 4 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    {memory.type === "video" ? (
                      <span className="fallback-card__video">
                        <PlayIcon aria-hidden="true" />
                        <span>Moving memory</span>
                      </span>
                    ) : (
                      <span className="fallback-card__open">Look closer</span>
                    )}
                  </button>
                  <div className="fallback-card__caption">
                    <div className="fallback-card__rule" aria-hidden="true" />
                    <p>{memory.caption}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="fallback-continue">
            <button type="button" className="fallback-continue__button" onClick={scrollToFinale}>
              There’s one last room
              <ChevronDownIcon aria-hidden="true" />
            </button>
          </div>
        </section>

        <section className="fallback-finale" id="fallback-finale" aria-labelledby="fallback-finale-title">
          <div className="fallback-finale__intro">
            <p className="eyebrow">The final room</p>
            <h2 id="fallback-finale-title">
              Twenty candles for <em>twenty years of you.</em>
            </h2>
          </div>

          <div className="fallback-finale__cake-stage">
            <span className="fallback-balloon fallback-balloon--one" aria-hidden="true" />
            <span className="fallback-balloon fallback-balloon--two" aria-hidden="true" />
            <span className="fallback-balloon fallback-balloon--three" aria-hidden="true" />
            <PinkBlossom className="fallback-finale__blossom fallback-finale__blossom--one" />
            <PinkBlossom className="fallback-finale__blossom fallback-finale__blossom--two" />
            <FallbackCake out={candlesOut} />
          </div>

          <div className="fallback-finale__panel">
            <FinalePanel
              name={museumContent.birthdayName}
              candlesOut={candlesOut}
              onWishComplete={handleWishComplete}
              onOpenReveal={openReveal}
              onBack={scrollToExhibits}
              onMicActiveChange={handleMicActiveChange}
            />
          </div>
        </section>
      </main>

      <footer className="fallback-footer">
        <HeartIcon aria-hidden="true" />
        <p>
          Made for {museumContent.birthdayName}, with more love than a website can
          hold.
        </p>
        <span>Happy 20th, my love.</span>
        <a
          className="fallback-credit"
          href={creator.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          © {creator.year} {creator.name} · github.com/{creator.handle}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </footer>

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

      {confettiActive ? <Confetti /> : null}
      {showReveal ? <FinalReveal onReplay={replay} onClose={closeReveal} /> : null}
    </div>
  );
}
