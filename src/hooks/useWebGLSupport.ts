import { useEffect, useState } from "react";
import { supportsWebGL } from "../utils/webgl";

/**
 * Runs the WebGL test after mount (never during SSR) so the site can choose
 * the full 3D museum or the accessible 2D gallery without flashing.
 */
export function useWebGLSupport(): boolean | null {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setSupported(supportsWebGL()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return supported;
}
