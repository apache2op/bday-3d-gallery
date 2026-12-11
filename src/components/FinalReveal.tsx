import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { creator, museumContent } from "../content";
import { assetUrl } from "../utils/assets";
import { useBodyScrollLock, useFocusTrap } from "../hooks/useFocusTrap";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { PinkBlossom } from "./Decorations";
import { CloseIcon, HeartIcon, PlayIcon } from "./Icons";

interface FinalRevealProps {
  onReplay: () => void;
  onClose: () => void;
}

/**
 * The last reveal. The letter is genuine DOM text (not an image) and the video
 * is created lazily. Supports both a local mp4 and a YouTube/Vimeo embed.
 */
export function FinalReveal({ onReplay, onClose }: FinalRevealProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [videoStarted, setVideoStarted] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const video = museumContent.personalVideo;

  useBodyScrollLock(true);
  useFocusTrap(overlayRef, true, onClose);

  useLayoutEffect(() => {
    if (reducedMotion || !overlayRef.current) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      // Essential copy is never set to opacity 0: the reveal stays readable
      // from the first paint, and the movement supplies the ceremony instead.
      timeline
        .from(".reveal-backdrop", { opacity: 0.6, duration: 0.6 })
        .from(
          ".reveal-topline, .reveal-title, .reveal-subtitle",
          { y: 20, duration: 0.8, stagger: 0.09 },
          "-=0.35",
        )
        .from(
          ".reveal-video, .reveal-letter",
          { opacity: 0.55, y: 26, duration: 0.75, stagger: 0.09 },
          "-=0.4",
        )
        .from(
          ".reveal-letter__heading, .reveal-letter__body, .reveal-letter__seal",
          { y: 9, duration: 0.4, stagger: 0.04 },
          "-=0.3",
        )
        .from(".reveal-footer", { y: 8, duration: 0.45 }, "-=0.25");
    }, overlayRef);
    return () => context.revert();
  }, [reducedMotion]);

  const title = video.title ?? "One last thing, for you";

  return createPortal(
    <div
      className="final-reveal"
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reveal-title"
      aria-describedby="reveal-subtitle"
    >
      <div className="reveal-backdrop" aria-hidden="true" />
      <div className="reveal-grain" aria-hidden="true" />
      <span className="reveal-number" aria-hidden="true">
        20
      </span>
      <PinkBlossom className="reveal-blossom reveal-blossom--one" />
      <PinkBlossom className="reveal-blossom reveal-blossom--two" />

      <button
        className="reveal-close"
        type="button"
        onClick={onClose}
        aria-label="Close the final letter"
      >
        <CloseIcon aria-hidden="true" />
      </button>

      <div className="final-reveal__content">
        <header className="reveal-header">
          <p className="reveal-topline eyebrow">One last exhibit, just for you</p>
          <h1 id="reveal-title" className="reveal-title">
            Happy 20th,
            <br />
            <em>my love.</em>
          </h1>
          <p id="reveal-subtitle" className="reveal-subtitle">
            The candles are out. The wish is yours. Now here is the part of the
            museum that was always waiting behind the last door.
          </p>
        </header>

        <div className="reveal-layout">
          <section className="reveal-video" aria-labelledby="personal-video-title">
            <div className="reveal-video__label">
              <span>
                <HeartIcon aria-hidden="true" /> A message from me
              </span>
              <span>Play with sound</span>
            </div>
            <h2 id="personal-video-title" className="sr-only">
              {title}
            </h2>

            {video.type === "embed" ? (
              <div className="reveal-embed">
                <iframe
                  src={video.src}
                  title={title}
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            ) : videoStarted ? (
              <div className="reveal-video__player">
                <video
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  poster={video.poster ? assetUrl(video.poster) : undefined}
                  aria-label={`Personal video message: ${title}`}
                  onError={() => setVideoError(true)}
                >
                  <source src={assetUrl(video.src)} type="video/mp4" />
                  {video.captionsSrc ? (
                    <track
                      kind="captions"
                      src={assetUrl(video.captionsSrc)}
                      srcLang="en"
                      label="English captions"
                      default
                    />
                  ) : null}
                  Your browser can’t play this video.
                </video>
                {videoError ? (
                  <div className="reveal-video__error" role="status">
                    The video couldn’t load. Check the file path in
                    <code> src/content.ts</code>, or use the transcript below.
                  </div>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                className="reveal-poster-button"
                onClick={() => setVideoStarted(true)}
                aria-label={`Play personal video: ${title}`}
              >
                {video.poster ? (
                  <img src={assetUrl(video.poster)} alt="" draggable={false} />
                ) : (
                  <span className="reveal-poster-fallback" aria-hidden="true" />
                )}
                <span className="reveal-play">
                  <PlayIcon aria-hidden="true" />
                  <span>Play my message</span>
                </span>
              </button>
            )}

            {video.transcript ? (
              <details className="reveal-transcript">
                <summary>Read the video transcript</summary>
                <p>{video.transcript}</p>
              </details>
            ) : null}
          </section>

          <article className="reveal-letter" aria-labelledby="letter-heading">
            <div className="reveal-letter__heading">
              <span className="reveal-letter__kiss" aria-hidden="true">
                <HeartIcon />
              </span>
              <p className="eyebrow">A short love letter</p>
              <h2 id="letter-heading">For your twentieth year</h2>
            </div>
            <p className="reveal-letter__body">{museumContent.finalLetter}</p>
            <div className="reveal-letter__seal" aria-hidden="true">
              <span>with all my love</span>
              <HeartIcon />
            </div>
          </article>
        </div>

        <footer className="reveal-footer">
          <button type="button" className="replay-button" onClick={onReplay}>
            <span>Replay museum</span>
            <span className="replay-button__arrow" aria-hidden="true">
              ↺
            </span>
          </button>
          <div className="reveal-footer__note">
            <p>
              {museumContent.birthdayName}, every year with you is my favorite year
              so far.
            </p>
            <a
              className="reveal-credit"
              href={creator.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              © {creator.year} {creator.name} · github.com/{creator.handle}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
