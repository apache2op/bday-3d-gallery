import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { museumContent, previewSource } from "./content";
import { useAmbientAudio } from "./hooks/useAmbientAudio";
import { usePrefersReducedMotion } from "./hooks/useMediaQuery";
import { useWebGLSupport } from "./hooks/useWebGLSupport";
import { assetUrl } from "./utils/assets";
import { FallbackGallery } from "./components/FallbackGallery";
import { IntroOverlay } from "./components/IntroOverlay";
import { LoadingScreen } from "./components/LoadingScreen";

// Three.js lives in its own chunk, loaded only when the 3D museum is entered.
const GalleryExperience = lazy(() =>
  import("./components/GalleryExperience").then((module) => ({
    default: module.GalleryExperience,
  })),
);

const BOOT_PREVIEWS = museumContent.memories
  .slice(0, 4)
  .map((memory) => previewSource(memory))
  .filter((source): source is string => Boolean(source));

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = assetUrl(src);
  });
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // eslint-disable-next-line no-console
    console.error("[museum] 3D scene failed; showing the 2D gallery.", error);
    this.props.onError();
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * App orchestration: boot the first images, invite her in, then choose the 3D
 * museum or the accessible 2D fallback. No audio is requested before a tap.
 */
export default function App() {
  const [bootProgress, setBootProgress] = useState(0.04);
  const [booted, setBooted] = useState(false);
  const [entered, setEntered] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [forceFlatGallery] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("view") === "2d";
  });
  const webglSupported = useWebGLSupport();
  const reducedMotion = usePrefersReducedMotion();
  const audio = useAmbientAudio(museumContent.audio);

  const isFallback =
    webglSupported === false || reducedMotion || sceneFailed || forceFlatGallery;
  const ready = booted && webglSupported !== null;

  /* Preload the first few visuals + local fonts before the invitation. */
  useEffect(() => {
    let cancelled = false;
    let completed = 0;
    const total = Math.max(1, BOOT_PREVIEWS.length);

    setBootProgress(0.08);
    const images = BOOT_PREVIEWS.map((src) =>
      preloadImage(src).then(() => {
        completed += 1;
        if (!cancelled) {
          setBootProgress(0.08 + (completed / total) * 0.78);
        }
      }),
    );

    const minimumTheatreTime = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 720);
    });

    Promise.all([
      Promise.all(images),
      document.fonts?.ready ?? Promise.resolve(),
      minimumTheatreTime,
    ]).then(() => {
      if (cancelled) return;
      setBootProgress(1);
      window.setTimeout(() => {
        if (!cancelled) setBooted(true);
      }, 140);
    });

    // Keep a minimum visible progress even if a file fails.
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled) {
        setBootProgress((current) => Math.max(current, 0.92));
      }
    }, 800);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  /* Document identity. */
  useEffect(() => {
    document.title = `${museumContent.birthdayName}’s 20th · The Museum of Us`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        `A little 3D birthday museum for ${museumContent.birthdayName}: twenty memories, a cake and a love letter.`,
      );
    }
  }, []);

  /* Only lock scrolling once we're inside the full-screen 3D museum. */
  useEffect(() => {
    const shouldLock = entered && !isFallback;
    document.documentElement.classList.toggle("is-scroll-locked", shouldLock);
    document.body.classList.toggle("is-scroll-locked", shouldLock);
    return () => {
      document.documentElement.classList.remove("is-scroll-locked");
      document.body.classList.remove("is-scroll-locked");
    };
  }, [entered, isFallback]);

  useEffect(() => {
    if (entered) window.scrollTo({ top: 0, behavior: "auto" });
  }, [entered]);

  const enterMuseum = useCallback(() => {
    // Called directly from the button's click, so this is the one safe moment
    // to begin our song. Sound settings still apply.
    if (museumContent.audio.enabledByDefault) audio.enable();
    setEntered(true);
  }, [audio]);

  if (!ready) {
    return <LoadingScreen progress={bootProgress} />;
  }

  if (!entered) {
    return <IntroOverlay onEnter={enterMuseum} />;
  }

  if (isFallback) {
    return (
      <FallbackGallery
        audio={audio}
        reason={reducedMotion ? "reduced-motion" : "no-webgl"}
      />
    );
  }

  return (
    <Suspense fallback={<LoadingScreen progress={0.96} />}>
      <WebGLErrorBoundary
        fallback={<FallbackGallery audio={audio} reason="no-webgl" />}
        onError={() => setSceneFailed(true)}
      >
        <GalleryExperience audio={audio} />
      </WebGLErrorBoundary>
    </Suspense>
  );
}
