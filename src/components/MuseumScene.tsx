import { Suspense, useEffect, useMemo, useRef } from "react";
import { AdaptiveDpr } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { museumContent } from "../content";
import {
  CAMERA,
  CORRIDOR_CENTER_Z,
  CORRIDOR_HALF_WIDTH,
  CORRIDOR_HEIGHT,
  CORRIDOR_LENGTH,
  FINALE_ROOM,
  FINALE_STEP,
  exhibitZ,
} from "../utils/layout";
import {
  createCarpetTexture,
  createGlowTexture,
  createWallTexture,
  createWoodTexture,
} from "../utils/proceduralTextures";
import {
  createFrameAssets,
  disposeFrameAssets,
  ExhibitFrame,
  type FrameSharedAssets,
} from "./ExhibitFrame";
import { CakeFinale } from "./CakeFinale";

interface MuseumSceneProps {
  activeIndex: number;
  candlesOut: boolean;
  onOpenMemory: (index: number) => void;
  /** Stop rendering the canvas while a full-screen DOM layer covers it. */
  paused?: boolean;
}

interface SceneResources {
  glowTexture: THREE.Texture;
  wallTexture: THREE.Texture;
  floorTexture: THREE.Texture;
  finalFloorTexture: THREE.Texture;
  carpetTexture: THREE.Texture;
  unitBox: THREE.BoxGeometry;
  unitPlane: THREE.PlaneGeometry;
  wall: THREE.MeshStandardMaterial;
  finalWall: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  finalFloor: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  carpet: THREE.MeshStandardMaterial;
  rug: THREE.MeshStandardMaterial;
  darkRose: THREE.MeshStandardMaterial;
  lampGlow: THREE.SpriteMaterial;
  haloGlow: THREE.SpriteMaterial;
  frameAssets: FrameSharedAssets;
}

function useSceneResources(): SceneResources {
  return useMemo(() => {
    const glowTexture = createGlowTexture();
    const wallTexture = createWallTexture();
    const floorTexture = createWoodTexture();
    const finalFloorTexture = floorTexture.clone();
    finalFloorTexture.repeat.set(2.2, 4.2);
    finalFloorTexture.needsUpdate = true;
    const carpetTexture = createCarpetTexture();

    const frameAssets = createFrameAssets(glowTexture);

    return {
      glowTexture,
      wallTexture,
      floorTexture,
      finalFloorTexture,
      carpetTexture,
      unitBox: new THREE.BoxGeometry(1, 1, 1),
      unitPlane: new THREE.PlaneGeometry(1, 1),
      wall: new THREE.MeshStandardMaterial({
        map: wallTexture,
        color: "#fff3ee",
        roughness: 0.92,
        metalness: 0,
      }),
      finalWall: new THREE.MeshStandardMaterial({
        map: wallTexture,
        color: "#ffe6e5",
        roughness: 0.9,
      }),
      floor: new THREE.MeshStandardMaterial({
        map: floorTexture,
        color: "#d0a889",
        roughness: 0.57,
        metalness: 0.02,
      }),
      finalFloor: new THREE.MeshStandardMaterial({
        map: finalFloorTexture,
        color: "#b68f73",
        roughness: 0.56,
      }),
      ceiling: new THREE.MeshStandardMaterial({
        color: "#4a2d20",
        roughness: 0.82,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: "#e2cbca",
        roughness: 0.78,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: "#ad824e",
        roughness: 0.36,
        metalness: 0.7,
      }),
      carpet: new THREE.MeshStandardMaterial({
        map: carpetTexture,
        color: "#e0abb5",
        roughness: 0.95,
      }),
      rug: new THREE.MeshStandardMaterial({
        color: "#542b38",
        roughness: 0.98,
      }),
      darkRose: new THREE.MeshStandardMaterial({
        color: "#6b3543",
        roughness: 0.88,
      }),
      lampGlow: new THREE.SpriteMaterial({
        map: glowTexture,
        color: "#ffd09a",
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      haloGlow: new THREE.SpriteMaterial({
        map: glowTexture,
        color: "#ffd9d0",
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      frameAssets,
    };
  }, []);
}

function disposeSceneResources(resources: SceneResources) {
  resources.glowTexture.dispose();
  resources.wallTexture.dispose();
  resources.floorTexture.dispose();
  resources.finalFloorTexture.dispose();
  resources.carpetTexture.dispose();
  resources.unitBox.dispose();
  resources.unitPlane.dispose();
  resources.wall.dispose();
  resources.finalWall.dispose();
  resources.floor.dispose();
  resources.finalFloor.dispose();
  resources.ceiling.dispose();
  resources.trim.dispose();
  resources.brass.dispose();
  resources.carpet.dispose();
  resources.rug.dispose();
  resources.darkRose.dispose();
  resources.lampGlow.dispose();
  resources.haloGlow.dispose();
  disposeFrameAssets(resources.frameAssets);
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* CAMERA                                                                     */
/* ─────────────────────────────────────────────────────────────────────────── */

function CameraRig({ activeIndex }: { activeIndex: number }) {
  const { camera, size } = useThree();
  // Must be a camera-like object: Object3D.lookAt points +Z at the target,
  // while cameras look down their local -Z axis.
  const dummy = useMemo(() => new THREE.PerspectiveCamera(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const targetPosition = useMemo(() => new THREE.Vector3(), []);
  const initialised = useRef(false);

  useFrame((state, delta) => {
    const portrait = size.width / size.height < 0.82;
    const time = state.clock.getElapsedTime();
    let fov: number = portrait ? CAMERA.portraitFov : CAMERA.desktopFov;

    if (activeIndex >= FINALE_STEP) {
      targetPosition.set(
        Math.sin(time * 0.25) * 0.025,
        portrait ? 1.78 : 1.82,
        FINALE_ROOM.cameraZ,
      );
      lookTarget.set(
        0,
        portrait ? 1.42 : 1.35,
        FINALE_ROOM.cakeZ + 0.15,
      );
      fov = portrait ? 53 : 42;
    } else {
      const index = Math.max(0, Math.min(activeIndex, museumContent.memories.length - 1));
      const memory = museumContent.memories[index];
      const frameZ = exhibitZ(index);
      const left = memory.side === "left";
      const crossCorridor = portrait ? 0.82 : 1.08;
      const zOffset = portrait ? 4.75 : 3.95;
      const eyeHeight = portrait ? 1.78 : CAMERA.eyeHeight;

      targetPosition.set(
        left ? crossCorridor : -crossCorridor,
        eyeHeight + Math.sin(time * 0.4) * 0.015,
        frameZ + zOffset,
      );
      lookTarget.set(
        left ? -4.16 : 4.16,
        portrait ? 1.29 : CAMERA.lookHeight,
        frameZ + 0.12,
      );
    }

    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    if (!initialised.current) {
      camera.position.copy(targetPosition);
      dummy.position.copy(camera.position);
      dummy.lookAt(lookTarget);
      camera.quaternion.copy(dummy.quaternion);
      initialised.current = true;
      return;
    }

    const positionAlpha = 1 - Math.exp(-delta * 2.9);
    const rotationAlpha = 1 - Math.exp(-delta * 3.2);
    camera.position.lerp(targetPosition, positionAlpha);
    dummy.position.copy(camera.position);
    dummy.lookAt(lookTarget);
    camera.quaternion.slerp(dummy.quaternion, rotationAlpha);
  });

  return null;
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* THE MOVING POOL OF GALLERY LIGHT                                           */
/* ─────────────────────────────────────────────────────────────────────────── */

function ActiveGalleryLight({ activeIndex }: { activeIndex: number }) {
  const light = useRef<THREE.PointLight>(null);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!light.current) return;
    if (activeIndex >= FINALE_STEP) {
      light.current.intensity = THREE.MathUtils.damp(light.current.intensity, 0, 4, delta);
      return;
    }
    const memory = museumContent.memories[Math.max(0, Math.min(activeIndex, 19))];
    const z = exhibitZ(activeIndex);
    target.set(memory.side === "left" ? -3.15 : 3.15, 3.55, z + 0.45);
    light.current.position.lerp(target, 1 - Math.exp(-delta * 3));
    light.current.intensity = THREE.MathUtils.damp(light.current.intensity, 4.2, 3, delta);
  });

  return (
    <pointLight
      ref={light}
      color="#ffd0a0"
      intensity={0}
      distance={7.5}
      decay={2}
      position={[0, 3.5, 2.5]}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* CORRIDOR ARCHITECTURE                                                      */
/* ─────────────────────────────────────────────────────────────────────────── */

function Corridor({ resources }: { resources: SceneResources }) {
  const pilasterZs = useMemo(
    () => Array.from({ length: 10 }, (_, index) => 2 - 2.4 - index * 9.6),
    [],
  );
  const beamZs = useMemo(
    () => Array.from({ length: 11 }, (_, index) => 5.8 - index * 9.6),
    [],
  );
  const pendantZs = useMemo(
    () => Array.from({ length: 10 }, (_, index) => 0.9 - index * 9.6),
    [],
  );

  return (
    <group>
      {/* Walnut plank floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, CORRIDOR_CENTER_Z]}>
        <planeGeometry args={[CORRIDOR_HALF_WIDTH * 2, CORRIDOR_LENGTH]} />
        <primitive object={resources.floor} attach="material" />
      </mesh>

      {/* Long wine-coloured runner */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, CORRIDOR_CENTER_Z]}>
        <planeGeometry args={[3.05, CORRIDOR_LENGTH - 2]} />
        <primitive object={resources.carpet} attach="material" />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[-1.54, 0.018, CORRIDOR_CENTER_Z]}
      >
        <planeGeometry args={[0.035, CORRIDOR_LENGTH - 2]} />
        <primitive object={resources.brass} attach="material" />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[1.54, 0.018, CORRIDOR_CENTER_Z]}
      >
        <planeGeometry args={[0.035, CORRIDOR_LENGTH - 2]} />
        <primitive object={resources.brass} attach="material" />
      </mesh>

      {/* Cream walls */}
      <mesh
        rotation-y={Math.PI / 2}
        position={[-CORRIDOR_HALF_WIDTH, CORRIDOR_HEIGHT / 2, CORRIDOR_CENTER_Z]}
      >
        <planeGeometry args={[CORRIDOR_LENGTH, CORRIDOR_HEIGHT]} />
        <primitive object={resources.wall} attach="material" />
      </mesh>
      <mesh
        rotation-y={-Math.PI / 2}
        position={[CORRIDOR_HALF_WIDTH, CORRIDOR_HEIGHT / 2, CORRIDOR_CENTER_Z]}
      >
        <planeGeometry args={[CORRIDOR_LENGTH, CORRIDOR_HEIGHT]} />
        <primitive object={resources.wall} attach="material" />
      </mesh>

      {/* Ceiling + beams */}
      <mesh
        rotation-x={Math.PI / 2}
        position={[0, CORRIDOR_HEIGHT, CORRIDOR_CENTER_Z]}
      >
        <planeGeometry args={[CORRIDOR_HALF_WIDTH * 2, CORRIDOR_LENGTH]} />
        <primitive object={resources.ceiling} attach="material" />
      </mesh>

      {beamZs.map((z) => (
        <group key={`beam-${z}`}>
          <mesh
            geometry={resources.unitBox}
            material={resources.ceiling}
            scale={[CORRIDOR_HALF_WIDTH * 2, 0.18, 0.24]}
            position={[0, CORRIDOR_HEIGHT - 0.1, z]}
          />
          <mesh
            geometry={resources.unitBox}
            material={resources.trim}
            scale={[0.18, 0.04, 0.28]}
            position={[0, CORRIDOR_HEIGHT - 0.23, z]}
          />
        </group>
      ))}

      {/* Crown moulding, baseboard and picture rail on both sides */}
      {[-1, 1].map((wallSide) => {
        const x = wallSide * (CORRIDOR_HALF_WIDTH - 0.04);
        return (
          <group key={`wall-trim-${wallSide}`}>
            <mesh
              geometry={resources.unitBox}
              material={resources.trim}
              scale={[0.13, 0.2, CORRIDOR_LENGTH]}
              position={[x, 0.1, CORRIDOR_CENTER_Z]}
            />
            <mesh
              geometry={resources.unitBox}
              material={resources.trim}
              scale={[0.1, 0.1, CORRIDOR_LENGTH]}
              position={[x, CORRIDOR_HEIGHT - 0.28, CORRIDOR_CENTER_Z]}
            />
            <mesh
              geometry={resources.unitBox}
              material={resources.brass}
              scale={[0.045, 0.028, CORRIDOR_LENGTH]}
              position={[x, CORRIDOR_HEIGHT - 0.225, CORRIDOR_CENTER_Z]}
            />
            {pilasterZs.map((z) => (
              <group key={`pilaster-${wallSide}-${z}`}>
                <mesh
                  geometry={resources.unitBox}
                  material={resources.trim}
                  scale={[0.1, CORRIDOR_HEIGHT - 0.75, 0.26]}
                  position={[x - wallSide * 0.045, CORRIDOR_HEIGHT / 2 - 0.05, z]}
                />
                <mesh
                  geometry={resources.unitBox}
                  material={resources.brass}
                  scale={[0.05, CORRIDOR_HEIGHT - 0.8, 0.035]}
                  position={[x - wallSide * 0.1, CORRIDOR_HEIGHT / 2 - 0.05, z]}
                />
              </group>
            ))}
          </group>
        );
      })}

      {/* Little ceiling pendants (mostly emissive, one actual light per zone) */}
      {pendantZs.map((z, index) => (
        <group key={`pendant-${z}`} position={[0, 0, z]}>
          <mesh
            geometry={resources.unitBox}
            material={resources.brass}
            scale={[0.035, 0.5, 0.035]}
            position={[0, CORRIDOR_HEIGHT - 0.28, 0]}
          />
          <mesh
            position={[0, CORRIDOR_HEIGHT - 0.56, 0]}
            material={resources.frameAssets.lamp}
          >
            <sphereGeometry args={[0.09, 12, 10]} />
          </mesh>
          <sprite
            material={resources.lampGlow}
            position={[0, CORRIDOR_HEIGHT - 0.56, 0]}
            scale={[1.15, 1.15, 1.15]}
          />
          {index === 1 || index === 6 ? (
            <pointLight
              color="#ffd1a0"
              intensity={16}
              distance={24}
              decay={2}
              position={[0, CORRIDOR_HEIGHT - 0.7, 0]}
            />
          ) : null}
        </group>
      ))}
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* THE FINAL PARTY ROOM                                                       */
/* ─────────────────────────────────────────────────────────────────────────── */

function FinaleRoomArchitecture({ resources }: { resources: SceneResources }) {
  const roomLength = FINALE_ROOM.frontZ - FINALE_ROOM.backZ;
  const roomWidth = FINALE_ROOM.halfWidth * 2;

  return (
    <group>
      {/* Floor + ceiling */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.002, FINALE_ROOM.centerZ]}
      >
        <planeGeometry args={[roomWidth, roomLength]} />
        <primitive object={resources.finalFloor} attach="material" />
      </mesh>
      <mesh
        rotation-x={Math.PI / 2}
        position={[0, FINALE_ROOM.height, FINALE_ROOM.centerZ]}
      >
        <planeGeometry args={[roomWidth, roomLength]} />
        <primitive object={resources.ceiling} attach="material" />
      </mesh>

      {/* Side walls */}
      <mesh
        rotation-y={Math.PI / 2}
        position={[-FINALE_ROOM.halfWidth, FINALE_ROOM.height / 2, FINALE_ROOM.centerZ]}
      >
        <planeGeometry args={[roomLength, FINALE_ROOM.height]} />
        <primitive object={resources.finalWall} attach="material" />
      </mesh>
      <mesh
        rotation-y={-Math.PI / 2}
        position={[FINALE_ROOM.halfWidth, FINALE_ROOM.height / 2, FINALE_ROOM.centerZ]}
      >
        <planeGeometry args={[roomLength, FINALE_ROOM.height]} />
        <primitive object={resources.finalWall} attach="material" />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, FINALE_ROOM.height / 2, FINALE_ROOM.backZ]}>
        <planeGeometry args={[roomWidth, FINALE_ROOM.height]} />
        <primitive object={resources.finalWall} attach="material" />
      </mesh>

      {/* Entry wall with a generous central arch. It sits behind the final
          camera, but adds a real sense of arrival during the transition. */}
      <group position={[0, 0, FINALE_ROOM.frontZ]}>
        {[-1, 1].map((side) => (
          <mesh
            key={`entry-side-${side}`}
            geometry={resources.unitBox}
            material={resources.finalWall}
            scale={[(roomWidth - 4) / 2, FINALE_ROOM.height, 0.28]}
            position={[side * (4 / 2 + (roomWidth - 4) / 4), FINALE_ROOM.height / 2, 0]}
          />
        ))}
        <mesh
          geometry={resources.unitBox}
          material={resources.finalWall}
          scale={[4, FINALE_ROOM.height - 4.2, 0.28]}
          position={[0, 4.2 + (FINALE_ROOM.height - 4.2) / 2, 0]}
        />
        <mesh
          rotation-z={0}
          position={[0, 2.2, 0.15]}
        >
          <torusGeometry args={[2, 0.06, 8, 42, Math.PI]} />
          <primitive object={resources.brass} attach="material" />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={`entry-post-${side}`}
            geometry={resources.unitBox}
            material={resources.brass}
            scale={[0.06, 2.2, 0.08]}
            position={[side * 2, 1.1, 0.15]}
          />
        ))}
      </group>

      {/* Bass/ceiling moulding in the party room */}
      {[-1, 1].map((side) => (
        <mesh
          key={`final-base-${side}`}
          geometry={resources.unitBox}
          material={resources.trim}
          scale={[0.15, 0.22, roomLength]}
          position={[
            side * (FINALE_ROOM.halfWidth - 0.06),
            0.11,
            FINALE_ROOM.centerZ,
          ]}
        />
      ))}
      <mesh
        geometry={resources.unitBox}
        material={resources.trim}
        scale={[roomWidth, 0.18, 0.12]}
        position={[0, FINALE_ROOM.height - 0.16, FINALE_ROOM.backZ + 0.03]}
      />

      {/* A warm halo on the back wall, centred behind the cake */}
      <mesh position={[0, FINALE_ROOM.height / 2 + 0.15, FINALE_ROOM.backZ + 0.035]}>
        <circleGeometry args={[2.3, 64]} />
        <meshBasicMaterial color="#ecc4c9" toneMapped={false} />
      </mesh>
      <mesh position={[0, FINALE_ROOM.height / 2 + 0.15, FINALE_ROOM.backZ + 0.06]}>
        <ringGeometry args={[2.3, 2.36, 64]} />
        <primitive object={resources.brass} attach="material" />
      </mesh>
      <sprite
        material={resources.haloGlow}
        position={[0, 2.75, FINALE_ROOM.backZ + 0.2]}
        scale={[6.8, 6.8, 6.8]}
      />

      {/* Round ceremonial rug under the cake */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.015, FINALE_ROOM.cakeZ]}
      >
        <circleGeometry args={[3.5, 64]} />
        <primitive object={resources.rug} attach="material" />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.022, FINALE_ROOM.cakeZ]}
      >
        <ringGeometry args={[3.2, 3.29, 64]} />
        <primitive object={resources.brass} attach="material" />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.023, FINALE_ROOM.cakeZ]}
      >
        <ringGeometry args={[3.29, 3.34, 64]} />
        <meshBasicMaterial color="#d89aa6" transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.023, FINALE_ROOM.cakeZ]}
      >
        <ringGeometry args={[2.58, 2.61, 64]} />
        <meshBasicMaterial color="#b99b70" transparent opacity={0.55} toneMapped={false} />
      </mesh>

      {/* Low side plinths, kept quiet so the cake is the focus */}
      {[-1, 1].map((side) => (
        <group key={`plinth-${side}`} position={[side * 4.5, 0, FINALE_ROOM.cakeZ + 0.3]}>
          <mesh
            geometry={resources.unitBox}
            material={resources.ceiling}
            scale={[1.15, 0.78, 1.15]}
            position={[0, 0.39, 0]}
          />
          <mesh
            geometry={resources.unitBox}
            material={resources.brass}
            scale={[1.23, 0.045, 1.23]}
            position={[0, 0.8, 0]}
          />
          <mesh
            geometry={resources.unitBox}
            material={resources.darkRose}
            scale={[0.7, 0.52, 0.7]}
            position={[0, 1.08, 0]}
          />
          <sprite
            material={resources.lampGlow}
            position={[0, 1.58, 0]}
            scale={[1.6, 1.6, 1.6]}
          />
        </group>
      ))}

      {/* Invisible pendant light. Keeping the fixture out of frame lets the
          pink halo remain the room's visual centre. */}
      <group position={[0, FINALE_ROOM.height, FINALE_ROOM.cakeZ]}>
        <pointLight
          color="#ffd3b2"
          intensity={30}
          distance={14}
          decay={2}
          position={[0, -0.9, 0]}
        />
      </group>

      {/* Two soft sconces, static light shapes only */}
      {[-1, 1].map((side) => (
        <group key={`sconce-${side}`} position={[side * 5.9, 2.75, FINALE_ROOM.backZ + 0.3]}>
          <mesh geometry={resources.unitBox} material={resources.brass} scale={[0.62, 0.035, 0.05]} />
          <mesh position={[0, 0.2, 0.08]} material={resources.frameAssets.lamp}>
            <sphereGeometry args={[0.055, 10, 8]} />
          </mesh>
          <sprite material={resources.lampGlow} position={[0, 0.22, 0.12]} scale={[0.8, 0.8, 0.8]} />
        </group>
      ))}
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* DUST / ATMOSPHERE                                                          */
/* ─────────────────────────────────────────────────────────────────────────── */

function Dust({ glowTexture, count }: { glowTexture: THREE.Texture; count: number }) {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 8.4;
      positions[index * 3 + 1] = 0.35 + Math.random() * 3.4;
      positions[index * 3 + 2] = 5 - Math.random() * 111;
      speeds[index] = 0.008 + Math.random() * 0.024;
      phases[index] = Math.random() * Math.PI * 2;
    }
    const nextGeometry = new THREE.BufferGeometry();
    nextGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    (nextGeometry as THREE.BufferGeometry & { userData: Record<string, unknown> }).userData = {
      speeds,
      phases,
    };
    return nextGeometry;
  }, [count]);

  useFrame((state, delta) => {
    const attribute = geometry.attributes.position as THREE.BufferAttribute;
    const speeds = (geometry.userData.speeds as Float32Array | undefined) ?? null;
    const phases = (geometry.userData.phases as Float32Array | undefined) ?? null;
    if (!speeds || !phases) return;
    const time = state.clock.getElapsedTime();
    for (let index = 0; index < attribute.count; index += 1) {
      const y = attribute.getY(index);
      const nextY = y - delta * speeds[index];
      attribute.setY(index, nextY < 0.2 ? 3.7 : nextY);
      attribute.setX(
        index,
        attribute.getX(index) + Math.sin(time * 0.1 + phases[index]) * delta * 0.008,
      );
    }
    attribute.needsUpdate = true;
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={2}>
      <pointsMaterial
        map={glowTexture}
        color="#ffe2b8"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.46}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* SCENE                                                                      */
/* ─────────────────────────────────────────────────────────────────────────── */

function SceneContents({ activeIndex, candlesOut, onOpenMemory }: MuseumSceneProps) {
  const resources = useSceneResources();

  useEffect(() => {
    return () => disposeSceneResources(resources);
  }, [resources]);

  const dustCount = typeof window !== "undefined" && window.innerWidth < 760 ? 110 : 260;

  return (
    <>
      <color attach="background" args={["#20130f"]} />
      <fogExp2 attach="fog" args={["#2b1b14", 0.012]} />
      <ambientLight intensity={0.38} color="#ffe8dc" />
      <hemisphereLight args={["#f9dfe1", "#2b1517", 0.56]} />
      <directionalLight position={[2.5, 5.5, 8]} intensity={0.62} color="#ffd9be" />

      <CameraRig activeIndex={activeIndex} />
      <ActiveGalleryLight activeIndex={activeIndex} />

      <Corridor resources={resources} />
      <FinaleRoomArchitecture resources={resources} />

      {museumContent.memories.map((memory, index) => {
        const left = memory.side === "left";
        return (
          <ExhibitFrame
            key={memory.id}
            memory={memory}
            index={index}
            activeIndex={activeIndex}
            assets={resources.frameAssets}
            position={[left ? -4.43 : 4.43, 2.16, exhibitZ(index)]}
            rotationY={left ? Math.PI / 2 : -Math.PI / 2}
            onOpen={onOpenMemory}
          />
        );
      })}

      <CakeFinale out={candlesOut} />
      <Dust glowTexture={resources.glowTexture} count={dustCount} />
    </>
  );
}

/**
 * The full 3D museum. The DOM caption, lightbox and finale controls live
 * outside the canvas so all text remains accessible and selectable.
 */
export function MuseumScene({
  activeIndex,
  candlesOut,
  onOpenMemory,
  paused = false,
}: MuseumSceneProps) {
  // Phones don't need a 2x backbuffer for this soft, atmospheric scene. This
  // cuts the fragment workload substantially while staying visually crisp.
  const isMobile =
    typeof window !== "undefined" &&
    (window.innerWidth <= 820 || window.matchMedia("(pointer: coarse)").matches);
  const dprCap = isMobile ? 1.6 : 2;

  return (
    <div className="museum-canvas-wrap" aria-hidden="true">
      <Canvas
        dpr={[1, dprCap]}
        frameloop={paused ? "never" : "always"}
        camera={{ position: [1.2, 1.75, 5.2], fov: 43, near: 0.1, far: 150 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.92;
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <AdaptiveDpr />
        <Suspense fallback={null}>
          <SceneContents
            activeIndex={activeIndex}
            candlesOut={candlesOut}
            onOpenMemory={onOpenMemory}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
