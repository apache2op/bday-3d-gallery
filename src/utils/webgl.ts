/** Returns true when the browser can create a WebGL context. */
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");

    if (!context) return false;

    // Free the test context immediately on browsers that allow it.
    if (context instanceof WebGLRenderingContext || context instanceof WebGL2RenderingContext) {
      const lose = context.getExtension("WEBGL_lose_context");
      lose?.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}
