import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";

const COLORS = [
  "#d48b9b",
  "#e8b1bc",
  "#f2d2d7",
  "#b96d80",
  "#e8c5ae",
  "#f7e8df",
  "#c17f8f",
];

interface Piece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  drift: number;
  rotate: number;
  width: number;
  height: number;
  color: string;
  round: boolean;
  burst: boolean;
  angle: number;
  distance: number;
}

/**
 * Lightweight CSS/GSAP confetti and ribbons. No canvas, no extra 3D draw calls.
 */
export function Confetti() {
  const layerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  const pieces = useMemo<Piece[]>(() => {
    let seed = 2026;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    return Array.from({ length: 74 }, (_, index) => ({
      id: index,
      left: 4 + random() * 92,
      delay: random() * 1.5,
      duration: 2.8 + random() * 2.8,
      drift: (random() - 0.5) * 220,
      rotate: random() * 720 - 360,
      width: index % 7 === 0 ? 5 : 6 + random() * 7,
      height: index % 5 === 0 ? 18 + random() * 16 : 6 + random() * 8,
      color: COLORS[index % COLORS.length],
      round: index % 9 === 0,
      burst: index < 26,
      angle: random() * Math.PI * 2,
      distance: 90 + random() * 320,
    }));
  }, []);

  useEffect(() => {
    if (reducedMotion || !layerRef.current) return;
    const context = gsap.context(() => {
      const nodes = layerRef.current?.querySelectorAll<HTMLElement>(".confetti__piece");
      nodes?.forEach((node, index) => {
        const piece = pieces[index];
        if (!piece) return;

        if (piece.burst) {
          const x = Math.cos(piece.angle) * piece.distance;
          const y = Math.sin(piece.angle) * piece.distance - 80;
          gsap.set(node, { x: 0, y: 0, scale: 0.6, rotate: 0, opacity: 1 });
          gsap
            .timeline({ delay: index * 0.018 })
            .to(node, {
              x,
              y,
              scale: 1,
              duration: 0.75,
              ease: "power3.out",
            })
            .to(
              node,
              {
                x: x + piece.drift * 0.45,
                y: window.innerHeight * 0.75,
                rotate: piece.rotate * 1.7,
                duration: 2.8 + (index % 5) * 0.22,
                ease: "power1.in",
              },
              ">-0.1",
            )
            .to(node, { opacity: 0, duration: 0.7 }, ">-0.7");
        } else {
          gsap.set(node, { x: 0, y: -80, rotate: 0, opacity: 0 });
          gsap
            .timeline({ delay: piece.delay + 0.35 })
            .to(node, { opacity: 1, duration: 0.15 })
            .to(
              node,
              {
                y: window.innerHeight + 90,
                x: piece.drift,
                rotate: piece.rotate,
                duration: piece.duration,
                ease: "none",
              },
              0,
            )
            .to(node, { opacity: 0, duration: 0.6 }, `>${piece.duration - 0.8}`);
        }
      });
    }, layerRef);
    return () => context.revert();
  }, [pieces, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div className="confetti-layer" ref={layerRef} aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className={`confetti__piece ${piece.round ? "confetti__piece--round" : ""} ${piece.burst ? "confetti__piece--burst" : ""}`}
          style={
            {
              left: piece.burst ? "50vw" : `${piece.left}vw`,
              top: piece.burst ? "54dvh" : "-5vh",
              width: `${piece.width}px`,
              height: `${piece.height}px`,
              background: piece.color,
              borderRadius: piece.round ? "50%" : "1px",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
