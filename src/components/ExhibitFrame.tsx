import { useEffect, useMemo } from "react";
import { type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Memory } from "../content";
import { useLazyTexture } from "../hooks/useLazyTexture";

const FRAME_W = 3.15;
const FRAME_H = 2.4;
const RAIL = 0.17;
const DEPTH = 0.16;
const MAT_W = FRAME_W - RAIL * 2 - 0.02;
const MAT_H = FRAME_H - RAIL * 2 - 0.02;

export interface FrameSharedAssets {
  unitBox: THREE.BoxGeometry;
  unitPlane: THREE.PlaneGeometry;
  photoPlane: THREE.PlaneGeometry;
  matPlane: THREE.PlaneGeometry;
  backingPlane: THREE.PlaneGeometry;
  glowPlane: THREE.PlaneGeometry;
  playDisc: THREE.CircleGeometry;
  playTriangle: THREE.ShapeGeometry;
  walnut: THREE.MeshStandardMaterial;
  walnutDark: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  matBoard: THREE.MeshStandardMaterial;
  backing: THREE.MeshStandardMaterial;
  glow: THREE.MeshBasicMaterial;
  lamp: THREE.MeshBasicMaterial;
  glassSheen: THREE.MeshBasicMaterial;
  playCream: THREE.MeshBasicMaterial;
}

/** Shared geometries/materials: 20 exhibits, one set of frame assets. */
export function createFrameAssets(glowTexture: THREE.Texture): FrameSharedAssets {
  const playShape = new THREE.Shape();
  playShape.moveTo(-0.045, -0.065);
  playShape.lineTo(-0.045, 0.065);
  playShape.lineTo(0.065, 0);
  playShape.closePath();

  // A narrow soft sheen so photographs read like glazed prints, not stickers.
  const sheenCanvas = document.createElement("canvas");
  sheenCanvas.width = 256;
  sheenCanvas.height = 256;
  const sheenContext = sheenCanvas.getContext("2d");
  if (sheenContext) {
    const gradient = sheenContext.createLinearGradient(0, 0, 256, 256);
    gradient.addColorStop(0, "rgba(255,255,255,0.22)");
    gradient.addColorStop(0.28, "rgba(255,255,255,0.03)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    sheenContext.fillStyle = gradient;
    sheenContext.fillRect(0, 0, 256, 256);
  }
  const sheenTexture = new THREE.CanvasTexture(sheenCanvas);
  sheenTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    unitBox: new THREE.BoxGeometry(1, 1, 1),
    unitPlane: new THREE.PlaneGeometry(1, 1),
    photoPlane: new THREE.PlaneGeometry(2.4, 1.6),
    matPlane: new THREE.PlaneGeometry(MAT_W, MAT_H),
    backingPlane: new THREE.PlaneGeometry(FRAME_W - 0.02, FRAME_H - 0.02),
    glowPlane: new THREE.PlaneGeometry(FRAME_W + 1.5, FRAME_H + 1.35),
    playDisc: new THREE.CircleGeometry(0.15, 32),
    playTriangle: new THREE.ShapeGeometry(playShape),
    walnut: new THREE.MeshStandardMaterial({
      color: "#4a2d21",
      roughness: 0.52,
      metalness: 0.06,
    }),
    walnutDark: new THREE.MeshStandardMaterial({
      color: "#2a1812",
      roughness: 0.66,
      metalness: 0.03,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: "#b78a52",
      roughness: 0.32,
      metalness: 0.72,
    }),
    matBoard: new THREE.MeshStandardMaterial({
      color: "#ece0cc",
      roughness: 0.94,
    }),
    backing: new THREE.MeshStandardMaterial({
      color: "#1d110c",
      roughness: 0.95,
    }),
    glow: new THREE.MeshBasicMaterial({
      map: glowTexture,
      color: "#ffd29b",
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    lamp: new THREE.MeshBasicMaterial({
      color: "#ffe2ae",
      toneMapped: false,
    }),
    glassSheen: new THREE.MeshBasicMaterial({
      map: sheenTexture,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      toneMapped: false,
    }),
    playCream: new THREE.MeshBasicMaterial({
      color: "#f9eedb",
      toneMapped: false,
    }),
  };
}

export function disposeFrameAssets(assets: FrameSharedAssets) {
  Object.values(assets).forEach((asset) => {
    if (asset instanceof THREE.Material || asset instanceof THREE.BufferGeometry) {
      asset.dispose();
    }
  });
  const sheen = assets.glassSheen.map;
  sheen?.dispose();
}

function makePlaqueMaterial(memory: Memory, index: number) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return null;

  context.fillStyle = "#eadcc4";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(90,60,35,0.35)";
  context.lineWidth = 2;
  context.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  context.fillStyle = "#4d3427";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "600 29px Georgia, serif";
  context.fillText(`EXHIBIT  ${String(index + 1).padStart(2, "0")}`, canvas.width / 2, 55);
  context.font = "400 16px Georgia, serif";
  context.fillStyle = "rgba(77,52,39,0.65)";
  context.fillText(memory.side === "left" ? "the left wing" : "the right wing", canvas.width / 2, 88);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.MeshBasicMaterial({
    map: texture,
    toneMapped: false,
    side: THREE.FrontSide,
  });
}

interface ExhibitFrameProps {
  memory: Memory;
  index: number;
  activeIndex: number;
  assets: FrameSharedAssets;
  position: [number, number, number];
  rotationY: number;
  onOpen: (index: number) => void;
}

/**
 * One real framed museum exhibit. All frame geometry and timber/brass/mat
 * materials are shared across the 20 exhibits by the parent.
 */
export function ExhibitFrame({
  memory,
  index,
  activeIndex,
  assets,
  position,
  rotationY,
  onOpen,
}: ExhibitFrameProps) {
  const isActive = activeIndex === index;
  // Only the active frame and its immediate neighbours need full textures.
  // At the finale the corridor is behind the camera, so just keep the last few.
  const closeEnough =
    activeIndex >= 20 ? index >= 17 : Math.abs(activeIndex - index) <= 2;
  const texture = useLazyTexture(memory.poster ?? memory.src, closeEnough);
  const photoMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(memory.accentColor ?? "#a78362"),
        toneMapped: false,
      }),
    [memory.accentColor],
  );
  const plaqueMaterial = useMemo(
    () => makePlaqueMaterial(memory, index),
    [index, memory],
  );

  useEffect(() => {
    if (texture) {
      photoMaterial.map = texture;
      photoMaterial.color.set("#ffffff");
      photoMaterial.needsUpdate = true;
    }
  }, [photoMaterial, texture]);

  useEffect(() => {
    return () => {
      photoMaterial.dispose();
      plaqueMaterial?.map?.dispose();
      plaqueMaterial?.dispose();
    };
  }, [photoMaterial, plaqueMaterial]);

  useEffect(() => {
    if (!isActive) document.body.style.cursor = "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [isActive]);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (!isActive) return;
    // Don't let a swipe/drag accidentally open a memory on release.
    if ("delta" in event && typeof event.delta === "number" && event.delta > 6) return;
    event.stopPropagation();
    onOpen(index);
  };

  const setHover = (hovering: boolean) => {
    if (!isActive) return;
    document.body.style.cursor = hovering ? "pointer" : "";
  };

  return (
    <group name={`exhibit-${index + 1}`} position={position} rotation-y={rotationY}>
      {/* Soft museum light bleeding out from behind the frame */}
      <mesh
        geometry={assets.glowPlane}
        material={assets.glow}
        position={[0, 0.02, -0.115]}
      />

      {/* Backing board, set back from the mat so the two coplanar surfaces can
          never z-fight (which shows up as a dark moiré on pale mats). */}
      <mesh
        geometry={assets.backingPlane}
        material={assets.backing}
        position={[0, 0, -0.085]}
      />
      <mesh
        geometry={assets.unitBox}
        material={assets.walnutDark}
        scale={[FRAME_W + 0.06, FRAME_H + 0.06, DEPTH * 0.5]}
        position={[0, 0, -0.055]}
      />

      <group
        onClick={handleClick}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
      >
        {/* Warm cream mat */}
        <mesh
          name={`exhibit-mat-${index + 1}`}
          geometry={assets.matPlane}
          material={assets.matBoard}
          position={[0, 0, 0.046]}
        />

        {/* The photograph / video poster */}
        <mesh
          name={`exhibit-photo-${index + 1}`}
          geometry={assets.photoPlane}
          material={photoMaterial}
          position={[0, 0, 0.063]}
        />
        <mesh
          name={`exhibit-glazing-${index + 1}`}
          geometry={assets.unitPlane}
          material={assets.glassSheen}
          scale={[2.4, 1.6, 1]}
          position={[0, 0, 0.071]}
        />

        {/* Video badge shown on the poster until it is opened */}
        {memory.type === "video" ? (
          <group position={[0.93, -0.57, 0.073]}>
            <mesh geometry={assets.playDisc} material={assets.brass} />
            <mesh
              geometry={assets.playTriangle}
              material={assets.playCream}
              position={[0.012, 0, 0.002]}
            />
          </group>
        ) : null}

        {/* Walnut moulding */}
        <mesh
          geometry={assets.unitBox}
          material={assets.walnut}
          scale={[FRAME_W, RAIL, DEPTH]}
          position={[0, FRAME_H / 2 - RAIL / 2, 0.03]}
        />
        <mesh
          geometry={assets.unitBox}
          material={assets.walnut}
          scale={[FRAME_W, RAIL, DEPTH]}
          position={[0, -FRAME_H / 2 + RAIL / 2, 0.03]}
        />
        <mesh
          geometry={assets.unitBox}
          material={assets.walnut}
          scale={[RAIL, FRAME_H - RAIL * 2, DEPTH]}
          position={[-FRAME_W / 2 + RAIL / 2, 0, 0.03]}
        />
        <mesh
          geometry={assets.unitBox}
          material={assets.walnut}
          scale={[RAIL, FRAME_H - RAIL * 2, DEPTH]}
          position={[FRAME_W / 2 - RAIL / 2, 0, 0.03]}
        />

        {/* Thin brass fillet around the mat */}
        <mesh
          geometry={assets.unitBox}
          material={assets.brass}
          scale={[MAT_W + 0.055, 0.022, 0.035]}
          position={[0, MAT_H / 2 + 0.045, 0.115]}
        />
        <mesh
          geometry={assets.unitBox}
          material={assets.brass}
          scale={[MAT_W + 0.055, 0.022, 0.035]}
          position={[0, -MAT_H / 2 - 0.045, 0.115]}
        />
        <mesh
          geometry={assets.unitBox}
          material={assets.brass}
          scale={[0.022, MAT_H + 0.11, 0.035]}
          position={[-MAT_W / 2 - 0.045, 0, 0.115]}
        />
        <mesh
          geometry={assets.unitBox}
          material={assets.brass}
          scale={[0.022, MAT_H + 0.11, 0.035]}
          position={[MAT_W / 2 + 0.045, 0, 0.115]}
        />
      </group>

      {/* A little patinated picture light above each frame */}
      <mesh
        geometry={assets.unitBox}
        material={assets.brass}
        scale={[1.05, 0.055, 0.075]}
        position={[0, FRAME_H / 2 + 0.2, 0.21]}
      />
      <mesh
        geometry={assets.unitBox}
        material={assets.lamp}
        scale={[0.78, 0.014, 0.026]}
        position={[0, FRAME_H / 2 + 0.162, 0.235]}
      />

      {/* Wall plaque */}
      {plaqueMaterial ? (
        <mesh
          geometry={assets.unitPlane}
          material={plaqueMaterial}
          scale={[0.92, 0.23, 1]}
          position={[0, -FRAME_H / 2 - 0.25, 0.075]}
        />
      ) : null}
    </group>
  );
}

export const frameDimensions = {
  width: FRAME_W,
  height: FRAME_H,
  photoWidth: 2.4,
  photoHeight: 1.6,
};
