import type { AmbientAudioControls } from "../hooks/useAmbientAudio";
import { VolumeOffIcon, VolumeOnIcon } from "./Icons";

interface SoundToggleProps {
  audio: AmbientAudioControls;
  tone?: "dark" | "light";
  label?: boolean;
}

/** Accessible sound control used by both the 3D museum and 2D fallback. */
export function SoundToggle({ audio, tone = "dark", label = true }: SoundToggleProps) {
  return (
    <button
      className={`sound-toggle sound-toggle--${tone} ${audio.playing ? "is-playing" : ""}`}
      type="button"
      onClick={audio.toggle}
      disabled={!audio.available}
      aria-pressed={audio.playing}
      aria-label={audio.playing ? "Turn our song off" : "Turn our song on"}
      title={audio.playing ? "Sound on — our song" : "Sound off"}
    >
      <span className="sound-toggle__icon">
        {audio.playing ? <VolumeOnIcon /> : <VolumeOffIcon />}
      </span>
      {label ? (
        <span className="sound-toggle__label">
          <span className="sound-toggle__bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {audio.playing ? "Our song" : "Sound off"}
        </span>
      ) : null}
    </button>
  );
}
