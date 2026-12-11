import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Memory } from "../content";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  PlayIcon,
} from "./Icons";

interface ExhibitPlaqueProps {
  memory: Memory;
  index: number;
  total: number;
  onOpen: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

/**
 * The real DOM plaque. The 3D frame carries the object; this carries the
 * legible, screen-reader-friendly caption, date and controls.
 */
export function ExhibitPlaque({
  memory,
  index,
  total,
  onOpen,
  onPrev,
  onNext,
}: ExhibitPlaqueProps) {
  const plaqueRef = useRef<HTMLElement>(null);
  const accent = memory.accentColor ?? "#b9895d";
  const reducedMotion = usePrefersReducedMotion();
  const isFirst = index === 0;
  const isLast = index === total - 1;

  useEffect(() => {
    if (reducedMotion || !plaqueRef.current) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        ".plaque-animate",
        { opacity: 0.4, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.045,
          ease: "power3.out",
          overwrite: true,
        },
      );
    }, plaqueRef);
    return () => context.revert();
  }, [index, reducedMotion]);

  return (
    <aside
      ref={plaqueRef}
      className="exhibit-plaque"
      style={{ "--plaque-accent": accent } as React.CSSProperties}
      aria-labelledby={`plaque-caption-${memory.id}`}
    >
      <span className="exhibit-plaque__accent" aria-hidden="true" />
      <div className="plaque-animate exhibit-plaque__meta">
        <span className="exhibit-plaque__number">
          No. {String(index + 1).padStart(2, "0")}
        </span>
        <span className="exhibit-plaque__type">
          {memory.type === "video" ? (
            <>
              <PlayIcon aria-hidden="true" /> moving memory
            </>
          ) : (
            "photograph"
          )}
        </span>
        {memory.date ? (
          <time className="exhibit-plaque__date">{memory.date}</time>
        ) : null}
      </div>

      <p
        id={`plaque-caption-${memory.id}`}
        className="plaque-animate exhibit-plaque__caption"
      >
        {memory.caption}
      </p>

      <div className="plaque-animate exhibit-plaque__legend">
        <span className="exhibit-plaque__legend-line" aria-hidden="true" />
        <span>tap a frame to look closer</span>
      </div>

      <div className="plaque-animate exhibit-plaque__actions">
        <button
          className="plaque-nav plaque-nav--prev"
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          aria-label="Previous exhibit"
        >
          <ArrowLeftIcon aria-hidden="true" />
          <span>Back</span>
        </button>

        <button
          className="plaque-view"
          type="button"
          onClick={() => onOpen(index)}
          aria-label={
            memory.type === "video"
              ? `Play video: ${memory.caption}`
              : `Look closer: ${memory.caption}`
          }
        >
          <span>{memory.type === "video" ? "Watch memory" : "Look closer"}</span>
          <ArrowUpRightIcon aria-hidden="true" />
        </button>

        <button
          className="plaque-nav plaque-nav--next"
          type="button"
          onClick={onNext}
          aria-label={isLast ? "Go to the final room" : "Next exhibit"}
        >
          <span>{isLast ? "Wish" : "Next"}</span>
          <ArrowRightIcon aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
