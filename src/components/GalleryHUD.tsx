import type { AmbientAudioControls } from "../hooks/useAmbientAudio";
import { FINALE_STEP } from "../utils/layout";
import { HeartIcon } from "./Icons";
import { SoundToggle } from "./SoundToggle";

interface GalleryHUDProps {
  name: string;
  activeIndex: number;
  total: number;
  audio: AmbientAudioControls;
}

/** Top-of-museum identity, progress and sound controls. */
export function GalleryHUD({ name, activeIndex, total, audio }: GalleryHUDProps) {
  const isFinale = activeIndex >= FINALE_STEP;
  const exhibitNumber = Math.min(activeIndex + 1, total);
  const progress = isFinale ? 1 : (activeIndex + 1) / total;
  const label = isFinale ? "The final room" : `Exhibit ${String(exhibitNumber).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  return (
    <header className="museum-hud">
      <div className="museum-hud__brand">
        <span className="museum-hud__crest" aria-hidden="true">
          <HeartIcon />
        </span>
        <span className="museum-hud__brand-copy">
          <strong>{name}’s</strong>
          <span>museum of us</span>
        </span>
      </div>

      <div className="museum-progress">
        <div className="museum-progress__label-row">
          <span>{label}</span>
          <span className="museum-progress__percentage" aria-hidden="true">
            {Math.round(progress * 100)}%
          </span>
        </div>
        <div
          className="museum-progress__track"
          role="progressbar"
          aria-label={isFinale ? "Finale" : "Museum progress"}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={exhibitNumber}
        >
          <span style={{ transform: `scaleX(${progress})` }} />
          {Array.from({ length: total }, (_, index) => (
            <i
              key={index}
              className={index < exhibitNumber ? "is-reached" : ""}
              style={{ left: `${((index + 1) / total) * 100}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <div className="museum-hud__actions">
        <SoundToggle audio={audio} label={false} />
      </div>
    </header>
  );
}
