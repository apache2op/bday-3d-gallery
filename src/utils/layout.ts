/**
 * Shared museum measurements.
 *
 * The 20 exhibits sit on alternating walls. The camera glides from one to the
 * next; the finale sits in a larger room beyond the last exhibit.
 */
export const EXHIBIT_COUNT = 20;
export const FINALE_STEP = EXHIBIT_COUNT;
export const EXHIBIT_SPACING = 4.8;
export const FIRST_EXHIBIT_Z = 2;
export const CORRIDOR_START_Z = 7.2;
export const CORRIDOR_END_Z = -94;
export const CORRIDOR_LENGTH = CORRIDOR_START_Z - CORRIDOR_END_Z;
export const CORRIDOR_CENTER_Z = (CORRIDOR_START_Z + CORRIDOR_END_Z) / 2;
export const CORRIDOR_HALF_WIDTH = 4.6;
export const CORRIDOR_HEIGHT = 4.05;

export const FINALE_ROOM = {
  centerZ: -102.75,
  backZ: -111.5,
  frontZ: -94,
  halfWidth: 6.6,
  height: 5.3,
  cakeZ: -103.3,
  cameraZ: -96,
} as const;

export function exhibitZ(index: number): number {
  return FIRST_EXHIBIT_Z - index * EXHIBIT_SPACING;
}

/** Camera framing, adjusted for narrow portrait screens in CameraRig. */
export const CAMERA = {
  desktopFov: 43,
  portraitFov: 55,
  eyeHeight: 1.72,
  // The camera looks a little below the centre of the frame so the artwork
  // sits in the upper half, leaving room for the DOM museum plaque.
  lookHeight: 1.4,
} as const;
