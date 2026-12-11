import { useEffect, type CSSProperties } from "react";
import { useBlowDetection } from "../hooks/useBlowDetection";
import { useHoldToComplete } from "../hooks/useHoldToComplete";
import { clamp } from "../utils/assets";
import { ArrowLeftIcon, ArrowUpRightIcon, HeartIcon, MicIcon } from "./Icons";

interface FinalePanelProps {
  name: string;
  candlesOut: boolean;
  onWishComplete: () => void;
  onOpenReveal: () => void;
  onBack: () => void;
  onMicActiveChange: (active: boolean) => void;
}

const HOLD_DURATION = 2600;

/**
 * The finale's accessible DOM control deck: mic first, hold fallback always
 * available, then the birthday reveal.
 */
export function FinalePanel({
  name,
  candlesOut,
  onWishComplete,
  onOpenReveal,
  onBack,
  onMicActiveChange,
}: FinalePanelProps) {
  const mic = useBlowDetection(() => onWishComplete());
  const hold = useHoldToComplete(HOLD_DURATION, candlesOut, () => onWishComplete());
  const listening = mic.status === "listening";
  const requesting = mic.status === "requesting";
  const microphoneUnavailable = mic.status === "unsupported";
  const holdPercent = Math.round(hold.progress * 100);

  useEffect(() => {
    const active = mic.status === "requesting" || mic.status === "listening";
    onMicActiveChange(active);
    return () => {
      if (active) onMicActiveChange(false);
    };
  }, [mic.status, onMicActiveChange]);

  useEffect(() => {
    if (candlesOut) mic.stop();
    // Only react to a completed wish; mic.stop is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candlesOut]);

  useEffect(() => {
    if (candlesOut) hold.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candlesOut]);

  const micLabel = requesting
    ? "Asking for permission…"
    : listening
      ? "Listening — tap to stop"
      : microphoneUnavailable
        ? "Mic unavailable"
        : mic.status === "denied" || mic.status === "error"
          ? "Try the mic again"
          : "Use mic";

  return (
    <section className="finale-panel" aria-labelledby="wish-title">
      <div className="finale-panel__heading">
        <span className="eyebrow">The final room · her birthday</span>
        <h2 id="wish-title">
          {candlesOut ? (
            <>
              Wish made, <em>{name}</em>.
            </>
          ) : (
            <>
              Make a wish, <em>{name}</em>.
            </>
          )}
        </h2>
      </div>

      {!candlesOut ? (
        <>
          <p className="finale-panel__intro">
            Twenty candles for twenty years of you. Blow into your mic or hold
            the button — the candles are listening.
          </p>

          <div className="wish-controls">
            <button
              type="button"
              className="mic-button"
              onClick={() => {
                if (listening) mic.stop();
                else mic.start();
              }}
              disabled={requesting || microphoneUnavailable || candlesOut}
              aria-pressed={listening}
            >
              <MicIcon aria-hidden="true" />
              <span>{micLabel}</span>
              {listening || requesting ? (
                <span
                  className="mic-level"
                  style={{ "--mic-level": clamp(mic.level, 0.04, 1) } as CSSProperties}
                  aria-hidden="true"
                >
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              ) : null}
            </button>

            <span className="wish-or" aria-hidden="true">
              or
            </span>

            <button
              type="button"
              className={`hold-button ${hold.holding ? "is-holding" : ""}`}
              disabled={candlesOut}
              aria-describedby="hold-help"
              onPointerDown={(event) => {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                hold.start();
              }}
              onPointerUp={() => hold.cancel()}
              onPointerCancel={() => hold.cancel()}
              onLostPointerCapture={() => hold.cancel()}
              onKeyDown={(event) => {
                if (event.key !== " " && event.key !== "Enter") return;
                event.preventDefault();
                if (!event.repeat) hold.start();
              }}
              onKeyUp={(event) => {
                if (event.key !== " " && event.key !== "Enter") return;
                event.preventDefault();
                hold.cancel();
              }}
              onBlur={() => hold.cancel()}
            >
              <span
                className="hold-button__fill"
                style={{ transform: `scaleX(${hold.progress})` }}
                aria-hidden="true"
              />
              <span className="hold-button__label">
                <HeartIcon aria-hidden="true" />
                {hold.holding ? `Keep holding… ${holdPercent}%` : "Hold to blow"}
              </span>
            </button>
            <div
              className="hold-progress sr-only"
              role="progressbar"
              aria-label="Hold progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={holdPercent}
            />
          </div>

          <p className="wish-status" aria-live="polite">
            {mic.message ||
              (listening
                ? "Take a breath and blow softly toward your phone."
                : "Mic access is only requested if you tap “Use mic.” Nothing is recorded.")}
          </p>

          <div className="finale-panel__footer">
            <button type="button" className="text-back" onClick={onBack}>
              <ArrowLeftIcon aria-hidden="true" />
              Back to the exhibits
            </button>
            <span id="hold-help" className="hold-help">
              Tip: a slow, steady breath works best. You can also hold the button
              for 3 seconds.
            </span>
          </div>
        </>
      ) : (
        <div className="wish-granted" aria-live="polite">
          <p>
            20 candles. 20 years. One wish I’ll keep safe for you.
          </p>
          <div className="wish-granted__actions">
            <button type="button" className="reveal-button" onClick={onOpenReveal}>
              <span>Open your present</span>
              <ArrowUpRightIcon aria-hidden="true" />
            </button>
            <span className="wish-granted__note">
              A letter and a little video are waiting for you.
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
