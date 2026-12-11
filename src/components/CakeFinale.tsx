import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createCakePlaqueTexture, createGlowTexture } from "../utils/proceduralTextures";
import { FINALE_ROOM } from "../utils/layout";

export const CANDLE_COUNT = 20;

interface CakeFinaleProps {
  out: boolean;
}

/** 20 candles arranged on a two-tier cake. */
const CANDLE_LAYOUT = Array.from({ length: CANDLE_COUNT }, (_, index) => {
  const isOuter = index < 12;
  const ringIndex = isOuter ? index : index - 12;
  const ringCount = isOuter ? 12 : 8;
  const angle = (ringIndex / ringCount) * Math.PI * 2 + (isOuter ? 0.16 : 0.54);
  const radius = isOuter ? 0.78 : 0.46;
  return {
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
    height: 0.38 + ((index * 7) % 5) * 0.028,
    colorIndex: index % 3,
    phase: index * 1.73,
  };
});

const WICK_BASE_Y = 1.66;

export function CakeFinale({ out }: CakeFinaleProps) {
  const flameRefs = useRef<Array<THREE.Group | null>>([]);
  const glowRefs = useRef<Array<THREE.Sprite | null>>([]);
  const candleLight = useRef<THREE.PointLight>(null);
  const cakeFillLight = useRef<THREE.PointLight>(null);
  const smokeRef = useRef<THREE.Points>(null);
  const outProgress = useRef(0);
  const flameOut = useRef(out);
  const litLightColor = useMemo(() => new THREE.Color("#ffbd7c"), []);
  const warmLightColor = useMemo(() => new THREE.Color("#ffd4a0"), []);
  flameOut.current = out;

  const resources = useMemo(() => {
    const glow = createGlowTexture();
    const plaque = createCakePlaqueTexture();
    const sphere = new THREE.SphereGeometry(1, 14, 10);
    const candle = new THREE.CylinderGeometry(0.023, 0.026, 1, 10);
    const wick = new THREE.CylinderGeometry(0.0045, 0.0045, 1, 5);
    const flame = new THREE.SphereGeometry(1, 12, 12);
    const flavors = {
      cream: new THREE.MeshStandardMaterial({
        color: "#f0d4d2",
        roughness: 0.78,
      }),
      blush: new THREE.MeshStandardMaterial({
        color: "#dda3ae",
        roughness: 0.8,
      }),
      frosting: new THREE.MeshStandardMaterial({
        color: "#faebe7",
        roughness: 0.9,
      }),
      roseFrosting: new THREE.MeshStandardMaterial({
        color: "#e7b2bd",
        roughness: 0.9,
      }),
      rosePetal: new THREE.MeshStandardMaterial({
        color: "#d58e9e",
        roughness: 0.74,
      }),
      roseLight: new THREE.MeshStandardMaterial({
        color: "#ebc1c9",
        roughness: 0.82,
      }),
      ribbon: new THREE.MeshStandardMaterial({
        color: "#c8788d",
        roughness: 0.5,
        metalness: 0.04,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: "#b78b62",
        roughness: 0.3,
        metalness: 0.72,
      }),
      candleCream: new THREE.MeshStandardMaterial({ color: "#f6e3df", roughness: 0.72 }),
      candleRose: new THREE.MeshStandardMaterial({ color: "#cd7c90", roughness: 0.74 }),
      candleGold: new THREE.MeshStandardMaterial({ color: "#dcaaa5", roughness: 0.6 }),
      wick: new THREE.MeshBasicMaterial({ color: "#2a1b13" }),
      flameOuter: new THREE.MeshBasicMaterial({
        color: "#ff9f43",
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        toneMapped: false,
      }),
      flameInner: new THREE.MeshBasicMaterial({
        color: "#fff0a3",
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
        toneMapped: false,
      }),
      glowSprite: new THREE.SpriteMaterial({
        map: glow,
        color: "#ffab54",
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      smokeSprite: new THREE.PointsMaterial({
        map: glow,
        color: "#8c7b6c",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        size: 0.22,
        sizeAttenuation: true,
        toneMapped: false,
      }),
      plaque: new THREE.MeshBasicMaterial({
        map: plaque,
        toneMapped: false,
      }),
      plaqueTexture: plaque,
    };
    const candleMaterials = [flavors.candleCream, flavors.candleRose, flavors.candleGold];

    return { glow, sphere, candle, wick, flame, flavors, candleMaterials };
  }, []);

  const smokeGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(CANDLE_COUNT * 3);
    CANDLE_LAYOUT.forEach((candle, index) => {
      positions[index * 3] = candle.x;
      positions[index * 3 + 1] = WICK_BASE_Y + candle.height + 0.08;
      positions[index * 3 + 2] = candle.z;
    });
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  useEffect(() => {
    return () => {
      Object.values(resources.flavors).forEach((resource) => {
        if (resource instanceof THREE.Material) resource.dispose();
        if (resource instanceof THREE.Texture) resource.dispose();
      });
      resources.glow.dispose();
      resources.sphere.dispose();
      resources.candle.dispose();
      resources.wick.dispose();
      resources.flame.dispose();
      smokeGeometry.dispose();
    };
  }, [resources, smokeGeometry]);

  useFrame((state, delta) => {
    const clock = state.clock.getElapsedTime();
    outProgress.current = THREE.MathUtils.damp(
      outProgress.current,
      flameOut.current ? 1 : 0,
      flameOut.current ? 2.4 : 8,
      delta,
    );
    const extinguish = THREE.MathUtils.clamp(1 - outProgress.current, 0, 1);

    flameRefs.current.forEach((flame, index) => {
      if (!flame) return;
      const candle = CANDLE_LAYOUT[index];
      const flicker = 0.86 + Math.sin(clock * 9 + candle.phase) * 0.08 + Math.sin(clock * 16 + index) * 0.045;
      flame.scale.setScalar(extinguish * flicker);
      // This group already lives inside the candle's local group, so keep the
      // offset relative to the wick — not the whole cake.
      flame.position.y =
        candle.height + 0.065 + Math.sin(clock * 3.3 + candle.phase) * 0.008;
    });

    glowRefs.current.forEach((glow, index) => {
      if (!glow) return;
      const flicker = 0.85 + Math.sin(clock * 6.5 + index * 1.3) * 0.14;
      glow.scale.setScalar(extinguish * flicker);
    });

    if (candleLight.current) {
      candleLight.current.intensity = THREE.MathUtils.damp(
        candleLight.current.intensity,
        out ? 0.25 : 2.2 + Math.sin(clock * 6.2) * 0.14,
        4,
        delta,
      );
    }
    if (cakeFillLight.current) {
      cakeFillLight.current.intensity = THREE.MathUtils.damp(
        cakeFillLight.current.intensity,
        out ? 8 : 2.4,
        1.6,
        delta,
      );
      cakeFillLight.current.color.lerp(
        out ? warmLightColor : litLightColor,
        Math.min(1, delta * 1.5),
      );
    }
    if (smokeRef.current) {
      smokeRef.current.visible = outProgress.current > 0.1;
      const positions = smokeRef.current.geometry.attributes.position as THREE.BufferAttribute;
      if (smokeRef.current.visible) {
        for (let i = 0; i < positions.count; i += 1) {
          const candle = CANDLE_LAYOUT[i];
          const currentY = positions.getY(i);
          const nextY = currentY + delta * 0.045 * (1 + (i % 4) * 0.24);
          positions.setY(
            i,
            nextY > WICK_BASE_Y + candle.height + 0.95
              ? WICK_BASE_Y + candle.height + 0.08
              : nextY,
          );
          const currentX = positions.getX(i);
          positions.setX(i, currentX + Math.sin(clock * 0.6 + i) * delta * 0.0025);
        }
        positions.needsUpdate = true;
      }
      resources.flavors.smokeSprite.opacity = Math.min(0.22, outProgress.current * 0.25);
    } else {
      resources.flavors.smokeSprite.opacity = 0;
    }
  });

  return (
    <group
      position={[0, 0, FINALE_ROOM.cakeZ]}
      name="birthday-cake-with-twenty-candles"
    >
      {/* Cake stand */}
      <mesh position={[0, 0.04, 0]} material={resources.flavors.brass}>
        <cylinderGeometry args={[0.62, 0.72, 0.08, 48]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={resources.flavors.brass}>
        <cylinderGeometry args={[0.18, 0.24, 0.26, 32]} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={resources.flavors.brass}>
        <cylinderGeometry args={[1.52, 1.38, 0.075, 64]} />
      </mesh>

      {/* Bottom tier */}
      <mesh position={[0, 0.71, 0]} material={resources.flavors.cream}>
        <cylinderGeometry args={[1.33, 1.34, 0.7, 64]} />
      </mesh>
      <mesh position={[0, 1.045, 0]} material={resources.flavors.roseFrosting}>
        <cylinderGeometry args={[1.355, 1.35, 0.11, 64]} />
      </mesh>

      {/* Top tier */}
      <mesh position={[0, 1.32, 0]} material={resources.flavors.blush}>
        <cylinderGeometry args={[0.97, 0.98, 0.5, 64]} />
      </mesh>
      <mesh position={[0, 1.575, 0]} material={resources.flavors.frosting}>
        <cylinderGeometry args={[1.01, 1.0, 0.105, 64]} />
      </mesh>

      {/* A dusty-pink ribbon around each tier */}
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[1.339, 1.34, 0.055, 64, 1, true]} />
        <primitive object={resources.flavors.ribbon} attach="material" />
      </mesh>
      <mesh position={[0, 1.26, 0]}>
        <cylinderGeometry args={[0.984, 0.989, 0.045, 64, 1, true]} />
        <primitive object={resources.flavors.ribbon} attach="material" />
      </mesh>

      {/* Piped frosting drips around both tiers */}
      {Array.from({ length: 22 }, (_, index) => {
        const angle = (index / 22) * Math.PI * 2;
        return (
          <mesh
            key={`bottom-drip-${index}`}
            geometry={resources.sphere}
            material={resources.flavors.roseFrosting}
            position={[Math.cos(angle) * 1.33, 1.005 - (index % 3) * 0.028, Math.sin(angle) * 1.33]}
            scale={[0.064, 0.08 + (index % 3) * 0.032, 0.064]}
          />
        );
      })}
      {Array.from({ length: 18 }, (_, index) => {
        const angle = (index / 18) * Math.PI * 2 + 0.2;
        return (
          <mesh
            key={`top-drip-${index}`}
            geometry={resources.sphere}
            material={resources.flavors.frosting}
            position={[Math.cos(angle) * 0.985, 1.535 - (index % 2) * 0.025, Math.sin(angle) * 0.985]}
            scale={[0.055, 0.075 + (index % 3) * 0.025, 0.055]}
          />
        );
      })}

      {/* A ring of little piped pearls at the base of the top tier */}
      {Array.from({ length: 22 }, (_, index) => {
        const angle = (index / 22) * Math.PI * 2;
        return (
          <mesh
            key={`pearl-${index}`}
            geometry={resources.sphere}
            material={resources.flavors.frosting}
            position={[Math.cos(angle) * 1.0, 1.09, Math.sin(angle) * 1.0]}
            scale={0.052}
          />
        );
      })}

      {/* A small garland of pink sugar roses around the top tier */}
      {Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2 + 0.15;
        return (
          <group
            key={`rose-${index}`}
            position={[Math.cos(angle) * 0.985, 1.34, Math.sin(angle) * 0.985]}
          >
            <mesh
              geometry={resources.sphere}
              material={resources.flavors.rosePetal}
              scale={[0.085, 0.075, 0.065]}
              rotation-z={angle}
            />
            <mesh
              geometry={resources.sphere}
              material={resources.flavors.roseLight}
              scale={[0.057, 0.054, 0.045]}
              position={[Math.cos(angle) * 0.035, 0.03, Math.sin(angle) * 0.035]}
            />
            <mesh
              geometry={resources.sphere}
              material={resources.flavors.rosePetal}
              scale={[0.032, 0.032, 0.026]}
              position={[Math.cos(angle) * 0.036, 0.067, Math.sin(angle) * 0.036]}
            />
          </group>
        );
      })}

      {/* Front plaque */}
      <group position={[0, 0.68, 1.345]}>
        <mesh material={resources.flavors.brass} position={[0, 0, -0.016]}>
          <boxGeometry args={[0.71, 0.71, 0.035]} />
        </mesh>
        <mesh material={resources.flavors.plaque} position={[0, 0, 0.005]}>
          <planeGeometry args={[0.64, 0.64]} />
        </mesh>
      </group>

      {/* Candles */}
      {CANDLE_LAYOUT.map((candle, index) => (
        <group
          key={`candle-${index}`}
          position={[candle.x, WICK_BASE_Y, candle.z]}
        >
          <mesh
            geometry={resources.candle}
            material={resources.candleMaterials[candle.colorIndex]}
            scale={[1, candle.height, 1]}
            position={[0, candle.height / 2, 0]}
          />
          <mesh
            geometry={resources.wick}
            material={resources.flavors.wick}
            scale={[1, 0.045, 1]}
            position={[0, candle.height + 0.022, 0]}
          />
          <group
            position={[0, candle.height + 0.065, 0]}
            ref={(group) => {
              flameRefs.current[index] = group;
            }}
          >
            <mesh
              geometry={resources.flame}
              material={resources.flavors.flameOuter}
              scale={[0.04, 0.09, 0.04]}
            />
            <mesh
              geometry={resources.flame}
              material={resources.flavors.flameInner}
              scale={[0.02, 0.048, 0.02]}
              position={[0, -0.006, 0]}
            />
            <sprite
              material={resources.flavors.glowSprite}
              scale={[0.22, 0.22, 0.22]}
              position={[0, 0.02, 0]}
              ref={(sprite) => {
                glowRefs.current[index] = sprite;
              }}
            />
          </group>
        </group>
      ))}

      {/* The glow of 20 flames, and a warmer room once they go out. */}
      <pointLight
        ref={candleLight}
        color="#ffb867"
        intensity={2.2}
        distance={5.5}
        decay={2}
        position={[0, 2.25, 0.25]}
      />
      <pointLight
        ref={cakeFillLight}
        color="#ffbd7c"
        intensity={2.4}
        distance={10}
        decay={2}
        position={[0, 3.4, 1]}
      />

      <points
        ref={smokeRef}
        geometry={smokeGeometry}
        material={resources.flavors.smokeSprite}
        visible={false}
      />
    </group>
  );
}
