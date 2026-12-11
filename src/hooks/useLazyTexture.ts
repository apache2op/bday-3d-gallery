import { useEffect, useState } from "react";
import * as THREE from "three";
import { assetUrl } from "../utils/assets";

const textureLoader = new THREE.TextureLoader();
const textureCache = new Map<string, THREE.Texture>();

/** Keep images in a fixed 3:2 opening, cropping as needed just like the frame. */
const PHOTO_ASPECT = 1.5;

function fitTextureToFrame(texture: THREE.Texture) {
  const image = texture.image as { width?: number; height?: number } | undefined;
  const imageWidth = image?.width ?? PHOTO_ASPECT;
  const imageHeight = image?.height ?? 1;
  const imageAspect = imageWidth / imageHeight;

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.generateMipmaps = true;

  if (imageAspect > PHOTO_ASPECT) {
    const repeatX = PHOTO_ASPECT / imageAspect;
    texture.repeat.set(repeatX, 1);
    texture.offset.set((1 - repeatX) / 2, 0);
  } else {
    const repeatY = imageAspect / PHOTO_ASPECT;
    texture.repeat.set(1, repeatY);
    texture.offset.set(0, (1 - repeatY) / 2);
  }
  texture.needsUpdate = true;
}

/**
 * Loads a texture only when its exhibit is close to the camera. Cached across
 * revisits. Videos only ever use their poster here — the actual mp4/video DOM
 * element is created when she opens the lightbox.
 */
export function useLazyTexture(src: string | undefined, enabled: boolean) {
  const [texture, setTexture] = useState<THREE.Texture | null>(() => {
    if (!src) return null;
    return textureCache.get(src) ?? null;
  });

  useEffect(() => {
    if (!src) {
      setTexture(null);
      return;
    }

    const cached = textureCache.get(src);
    if (cached) {
      setTexture(cached);
      return;
    }

    if (!enabled) return;

    let cancelled = false;
    textureLoader.load(
      assetUrl(src),
      (loaded) => {
        if (!loaded) return;
        fitTextureToFrame(loaded);
        textureCache.set(src, loaded);
        if (!cancelled) setTexture(loaded);
      },
      undefined,
      () => {
        // Leave the warm accent-colour placeholder in place. The site remains
        // usable even if one media file has a typo or failed to deploy.
        if (import.meta.env.DEV) {
          console.warn(`[museum] Could not load image texture: ${src}`);
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [src, enabled]);

  return texture;
}
