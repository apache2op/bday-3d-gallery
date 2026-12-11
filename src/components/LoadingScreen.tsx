import { museumContent } from "../content";
import { HeartIcon } from "./Icons";

interface LoadingScreenProps {
  progress: number;
}

/**
 * A short, intentional loading screen while the first few photographs are
 * decoded. The 3D scene itself is mounted only after the Enter tap.
 */
export function LoadingScreen({ progress }: LoadingScreenProps) {
  const percentage = Math.round(progress * 100);

  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-screen__glow" aria-hidden="true" />
      <div className="loading-screen__inner">
        <div className="loading-screen__mark" aria-hidden="true">
          <HeartIcon />
        </div>
        <p className="eyebrow eyebrow--light">The museum of us</p>
        <h1 className="loading-screen__title">
          A little museum for {museumContent.birthdayName}
          <span className="accent-italic">’s 20th</span>
        </h1>
        <div
          className="loading-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          aria-label="Preparing the museum"
        >
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        <p className="loading-screen__label">
          Preparing the first exhibits <span>{percentage}%</span>
        </p>
      </div>
    </div>
  );
}
