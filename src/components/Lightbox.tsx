import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import type { Memory } from "../content";
import { assetUrl } from "../utils/assets";
import { useBodyScrollLock, useFocusTrap } from "../hooks/useFocusTrap";
import {
  CloseIcon,
  PauseIcon,
  PlayIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "./Icons";

interface LightboxProps {
  memory: Memory;
  index: number;
  total: number;
  onClose: () => void;
  onVideoAudibleChange: (audible: boolean) => void;
}

function formatTime(value: number): string {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/**
 * A warm, accessible DOM lightbox. Videos are created only after she taps play,
 * start muted, and can be unmuted with one clear control.
 */
export function Lightbox({
  memory,
  index,
  total,
  onClose,
  onVideoAudibleChange,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [mediaError, setMediaError] = useState(false);
  const isVideo = memory.type === "video";

  useBodyScrollLock(true);
  useFocusTrap(dialogRef, true, onClose);

  useEffect(() => {
    const video = videoRef.current;
    return () => {
      video?.pause();
    };
  }, [started]);

  useEffect(() => {
    onVideoAudibleChange(Boolean(started && !muted && playing));
  }, [started, muted, onVideoAudibleChange, playing]);

  useEffect(() => {
    return () => {
      onVideoAudibleChange(false);
    };
  }, [onVideoAudibleChange]);

  const startVideo = () => {
    setMediaError(false);
    setStarted(true);
  };

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  };

  const toggleMuted = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted) void video.play().catch(() => undefined);
  };

  const seek = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value;
    setCurrentTime(value);
  };

  const progress = duration > 0 ? currentTime / duration : 0;

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      aria-describedby="lightbox-caption"
      ref={dialogRef}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        className="lightbox__close"
        type="button"
        onClick={onClose}
        aria-label="Close memory"
      >
        <CloseIcon aria-hidden="true" />
      </button>

      <div className="lightbox__dialog">
        <div className={`lightbox__media ${isVideo ? "lightbox__media--video" : ""}`}>
          {isVideo ? (
            started ? (
              <>
                <video
                  ref={videoRef}
                  className="lightbox__video"
                  src={assetUrl(memory.src)}
                  poster={memory.poster ? assetUrl(memory.poster) : undefined}
                  autoPlay
                  muted={muted}
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={memory.alt}
                  onClick={togglePlayback}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onTimeUpdate={(event) =>
                    setCurrentTime(event.currentTarget.currentTime)
                  }
                  onLoadedMetadata={(event) =>
                    setDuration(event.currentTarget.duration)
                  }
                  onError={() => setMediaError(true)}
                />
                {mediaError ? (
                  <div className="lightbox__media-error" role="status">
                    This video couldn’t load. Try replacing it in
                    <code> /public/assets/</code>.
                  </div>
                ) : null}
                {!playing && !mediaError ? (
                  <button
                    type="button"
                    className="lightbox__play-center"
                    onClick={togglePlayback}
                    aria-label="Play video"
                  >
                    <PlayIcon aria-hidden="true" />
                  </button>
                ) : null}
                <div className="lightbox__video-controls" aria-label="Video controls">
                  <button
                    type="button"
                    className="video-control"
                    onClick={togglePlayback}
                    aria-label={playing ? "Pause video" : "Play video"}
                  >
                    {playing ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
                  </button>
                  <span className="video-time" aria-hidden="true">
                    {formatTime(currentTime)}
                  </span>
                  <input
                    className="video-seek"
                    type="range"
                    min={0}
                    max={duration || 1}
                    step={0.1}
                    value={Math.min(currentTime, duration || 1)}
                    onChange={(event) => seek(Number(event.target.value))}
                    aria-label="Seek through video"
                    style={{ "--seek-progress": progress } as CSSProperties}
                  />
                  <span className="video-time" aria-hidden="true">
                    {formatTime(duration)}
                  </span>
                  <button
                    type="button"
                    className="video-control video-control--sound"
                    onClick={toggleMuted}
                    aria-label={muted ? "Unmute video" : "Mute video"}
                    aria-pressed={!muted}
                  >
                    {muted ? <VolumeOffIcon aria-hidden="true" /> : <VolumeOnIcon aria-hidden="true" />}
                    <span>{muted ? "Unmute" : "Sound on"}</span>
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="lightbox__poster-button"
                onClick={startVideo}
                aria-label={`Play video: ${memory.caption}`}
              >
                {memory.poster ? (
                  <img
                    src={assetUrl(memory.poster)}
                    alt=""
                    draggable={false}
                  />
                ) : (
                  <span className="lightbox__poster-fallback" aria-hidden="true" />
                )}
                <span className="lightbox__play-large">
                  <PlayIcon aria-hidden="true" />
                </span>
                <span className="lightbox__poster-label">
                  <span>Press play to watch</span>
                  <span>sound starts muted</span>
                </span>
              </button>
            )
          ) : (
            <img
              className="lightbox__image"
              src={assetUrl(memory.src)}
              alt={memory.alt}
            />
          )}
        </div>

        <div className="lightbox__details">
          <div className="lightbox__eyebrow">
            <span>Exhibit {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            <span>{memory.type === "video" ? "Moving memory" : "Photograph"}</span>
          </div>
          <h2 id="lightbox-title" className="lightbox__title">
            {memory.caption}
          </h2>
          <p id="lightbox-caption" className="lightbox__caption">
            {memory.date ? <span className="lightbox__date">{memory.date}</span> : null}
            A closer look at a moment I want to keep forever.{" "}
            <span className="lightbox__caption-alt">{memory.alt}</span>
          </p>
          <div className="lightbox__signature" aria-hidden="true">
            <span />
            <span>with love</span>
            <span />
          </div>
          <p className="lightbox__escape-hint">
            Tap outside or press <kbd>Esc</kbd> to return to the gallery.
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
