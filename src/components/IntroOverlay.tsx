import { useEffect, useRef } from "react";
import gsap from "gsap";
import { creator, museumContent, previewSource } from "../content";
import { assetUrl } from "../utils/assets";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";
import {
  ArrowRightIcon,
  HeartIcon,
  SparkleIcon,
  VolumeOnIcon,
} from "./Icons";
import { PinkBlossom } from "./Decorations";

interface IntroOverlayProps {
  onEnter: () => void;
}

function splitIntroTitle(title: string, name: string) {
  if (title.includes("{name}")) {
    const [before, after] = title.split("{name}");
    return { before, name, after };
  }
  return { before: title, name: "", after: "" };
}

/**
 * The invitation. Deliberately 2D + DOM for speed, accessibility and because a
 * museum ticket feels better in type than in WebGL. The 3D world mounts after
 * the Enter tap.
 */
export function IntroOverlay({ onEnter }: IntroOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { before, name, after } = splitIntroTitle(
    museumContent.introTitle,
    museumContent.birthdayName,
  );
  const previews = museumContent.memories.slice(0, 3);
  const soundNote = museumContent.audio.ambientSrc
    ? museumContent.audio.enabledByDefault
      ? "Our song begins when you enter"
      : "Sound off until you choose"
    : "A quiet visit, if you prefer";

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      // Keep every essential word visible from the first paint. The entrance
      // lives in the movement, so a slow browser or a paused tab can never hide
      // the invitation or the Enter button.
      timeline
        .from(".intro__topline", { y: -10, duration: 0.5 })
        .from(
          ".intro-copy > *",
          { y: 18, duration: 0.55, stagger: 0.06 },
          "-=0.3",
        )
        .from(
          ".intro-frame",
          {
            y: 24,
            rotate: (index: number) => (index === 0 ? 7 : index === 1 ? -6 : 3),
            duration: 0.8,
            stagger: 0.08,
          },
          "-=0.5",
        )
        .from(".intro__footer", { y: 8, duration: 0.45 }, "-=0.35");

      gsap.to(".intro-orbit--one", {
        y: -14,
        x: 8,
        rotate: 3,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".intro-orbit--two", {
        y: 10,
        x: -7,
        rotate: -2,
        duration: 7.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, rootRef);
    return () => context.revert();
  }, [reducedMotion]);

  return (
    <main className="intro" ref={rootRef}>
      <div className="intro__ambient" aria-hidden="true">
        <span className="intro__orb intro__orb--rose" />
        <span className="intro__orb intro__orb--gold" />
        <span className="intro__year">20</span>
        <PinkBlossom className="intro__blossom intro__blossom--one" />
        <PinkBlossom className="intro__blossom intro__blossom--two" />
      </div>

      <div className="intro__topline">
        <span className="intro__museum-mark">The museum of us</span>
        <span className="intro__edition">Private collection · No. 20</span>
      </div>

      <div className="intro__inner">
        <section className="intro-copy" aria-labelledby="intro-title">
          <div className="intro-copy__kicker">
            <span className="hairline" aria-hidden="true" />
            <span>An invitation, just for you</span>
          </div>

          <h1 id="intro-title" className="intro-title">
            {name ? (
              <>
                {before}
                <em>{name}</em>
                {after}
              </>
            ) : (
              before
            )}
          </h1>

          <p className="intro-subtitle">{museumContent.introSubtitle}</p>

          <div className="intro-copy__ornament" aria-hidden="true">
            <span />
            <HeartIcon />
            <span />
          </div>

          <button className="enter-button" type="button" onClick={onEnter}>
            <span>{museumContent.enterButtonText}</span>
            <span className="enter-button__icon">
              <ArrowRightIcon />
            </span>
          </button>

          <p className="intro-sound-note">
            <VolumeOnIcon aria-hidden="true" />
            {soundNote}
          </p>
        </section>

        <section className="intro-gallery" aria-label="A preview of the museum">
          <div className="intro-gallery__halo" aria-hidden="true" />
          {previews.map((memory, index) => {
            const galleryClass =
              index === 0
                ? "intro-frame intro-frame--main intro-orbit--one"
                : index === 1
                  ? "intro-frame intro-frame--left intro-orbit--two"
                  : "intro-frame intro-frame--right intro-orbit--one";

            return (
              <figure className={galleryClass} key={memory.id}>
                <div className="intro-frame__mat">
                  <img
                    src={assetUrl(previewSource(memory))}
                    alt={index === 0 ? memory.alt : ""}
                    aria-hidden={index === 0 ? undefined : true}
                    draggable={false}
                  />
                </div>
                <figcaption>
                  {index === 0 ? "our little collection" : "20 memories"}
                </figcaption>
              </figure>
            );
          })}

          <div className="intro-gallery__stamp" aria-hidden="true">
            <span>Her twentieth</span>
            <strong>20</strong>
            <span>Happy birthday, my love</span>
          </div>

          <SparkleIcon className="intro-gallery__sparkle" aria-hidden="true" />
        </section>
      </div>

      <footer className="intro__footer">
        <span>For the girl who makes ordinary days feel like occasions</span>
        <a
          className="intro__footer-love intro-credit"
          href={creator.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <HeartIcon aria-hidden="true" /> © {creator.year} {creator.name} · GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </footer>
    </main>
  );
}
