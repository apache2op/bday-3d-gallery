import { PinkBlossom } from "./Decorations";

/**
 * Gentle 2D balloons, hearts and blossoms for the final room. CSS-only,
 * pointer-events none, and hidden from screen readers so the real cake prompt
 * stays the focus.
 */
export function FinaleDecor() {
  return (
    <div className="finale-decor" aria-hidden="true">
      <div className="balloon balloon--one">
        <span className="balloon__body" />
        <span className="balloon__string" />
      </div>
      <div className="balloon balloon--two">
        <span className="balloon__body" />
        <span className="balloon__string" />
      </div>
      <div className="balloon balloon--three">
        <span className="balloon__body" />
        <span className="balloon__string" />
      </div>
      <span className="floating-heart floating-heart--one">❤</span>
      <span className="floating-heart floating-heart--two">❤</span>
      <span className="floating-heart floating-heart--three">❤</span>
      <span className="finale-bokeh finale-bokeh--one" />
      <span className="finale-bokeh finale-bokeh--two" />
      <PinkBlossom className="finale-blossom finale-blossom--one" />
      <PinkBlossom className="finale-blossom finale-blossom--two" />
      <PinkBlossom className="finale-blossom finale-blossom--three" />
    </div>
  );
}
