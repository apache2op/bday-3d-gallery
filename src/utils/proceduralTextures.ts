import * as THREE from "three";

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, context: canvas.getContext("2d") };
}

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

/** Soft warm radial used for dust, picture light bloom and wall lamps. */
export function createGlowTexture(): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(128, 128);
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,235,193,0.95)");
    gradient.addColorStop(0.2, "rgba(255,211,155,0.48)");
    gradient.addColorStop(0.55, "rgba(255,189,116,0.11)");
    gradient.addColorStop(1, "rgba(255,176,96,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Cream plaster with just enough tooth to catch warm light. */
export function createWallTexture(): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(512, 512);
  if (context) {
    context.fillStyle = "#e6dac7";
    context.fillRect(0, 0, 512, 512);

    const random = seededRandom(41);
    for (let i = 0; i < 5200; i += 1) {
      const alpha = 0.012 + random() * 0.03;
      context.fillStyle = random() > 0.5
        ? `rgba(96,72,51,${alpha})`
        : `rgba(255,249,234,${alpha * 1.5})`;
      const size = 0.5 + random() * 1.7;
      context.fillRect(random() * 512, random() * 512, size, size);
    }

    // Barely-there trowel marks.
    context.strokeStyle = "rgba(135,105,76,0.035)";
    context.lineWidth = 1;
    for (let i = 0; i < 20; i += 1) {
      context.beginPath();
      context.arc(random() * 512, random() * 512, 30 + random() * 120, 0, Math.PI);
      context.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(11, 1);
  texture.anisotropy = 4;
  return texture;
}

/** Walnut planks for the gallery floor. */
export function createWoodTexture(): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(512, 1024);
  if (!context) return new THREE.CanvasTexture(canvas);

  const random = seededRandom(2020);
  context.fillStyle = "#5b3a28";
  context.fillRect(0, 0, 512, 1024);

  const plankWidth = 128;
  for (let x = 0; x < 512; x += plankWidth) {
    const lightness = 0.88 + random() * 0.18;
    const red = Math.round(86 * lightness);
    const green = Math.round(55 * lightness);
    const blue = Math.round(37 * lightness);
    context.fillStyle = `rgb(${red},${green},${blue})`;
    context.fillRect(x + 2, 0, plankWidth - 4, 1024);

    for (let i = 0; i < 42; i += 1) {
      context.strokeStyle = `rgba(33,18,12,${0.025 + random() * 0.055})`;
      context.lineWidth = 0.7 + random() * 1.4;
      context.beginPath();
      const gy = random() * 1024;
      context.moveTo(x + 2, gy);
      context.bezierCurveTo(
        x + plankWidth * 0.3,
        gy + 30 + random() * 50,
        x + plankWidth * 0.7,
        gy - 30 - random() * 40,
        x + plankWidth - 2,
        gy + random() * 60,
      );
      context.stroke();
    }

    context.fillStyle = "rgba(25,13,9,0.45)";
    context.fillRect(x, 0, 2, 1024);

    // Staggered end-joints.
    const jointOffset = random() * 760;
    context.fillStyle = "rgba(25,13,9,0.28)";
    context.fillRect(x + 2, jointOffset, plankWidth - 4, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.6, 25);
  texture.anisotropy = 8;
  return texture;
}

/** A soft, deep burgundy runner with a woven texture. */
export function createCarpetTexture(): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(256, 512);
  if (!context) return new THREE.CanvasTexture(canvas);

  context.fillStyle = "#4d2925";
  context.fillRect(0, 0, 256, 512);

  const random = seededRandom(7);
  for (let i = 0; i < 2600; i += 1) {
    context.fillStyle = random() > 0.5
      ? `rgba(255,224,188,${0.012 + random() * 0.04})`
      : `rgba(23,9,8,${0.02 + random() * 0.04})`;
    context.fillRect(random() * 256, random() * 512, 1, 2 + random() * 4);
  }

  context.strokeStyle = "rgba(192,148,93,0.25)";
  context.lineWidth = 2;
  for (let y = 32; y < 512; y += 96) {
    context.beginPath();
    context.moveTo(32, y);
    context.lineTo(112, y + 28);
    context.lineTo(224, y);
    context.lineTo(144, y + 28);
    context.closePath();
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 22);
  texture.anisotropy = 4;
  return texture;
}

/** Small gold-and-cream "20" cake plaque. */
export function createCakePlaqueTexture(): THREE.CanvasTexture {
  const { canvas, context } = makeCanvas(512, 512);
  if (!context) return new THREE.CanvasTexture(canvas);

  const gradient = context.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, "#f8e8e5");
  gradient.addColorStop(1, "#ecc9cb");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);

  context.strokeStyle = "rgba(145,82,98,0.5)";
  context.lineWidth = 4;
  context.strokeRect(22, 22, 468, 468);
  context.strokeStyle = "rgba(145,82,98,0.22)";
  context.lineWidth = 2;
  context.strokeRect(38, 38, 436, 436);

  context.textAlign = "center";
  context.fillStyle = "#8b5260";
  context.font = "italic 30px Georgia, serif";
  context.fillText("happy birthday", 256, 170);
  context.font = "116px Georgia, serif";
  context.fillStyle = "#73404d";
  context.fillText("20", 256, 330);
  context.font = "italic 24px Georgia, serif";
  context.fillStyle = "rgba(115,64,77,0.72)";
  context.fillText("twenty years of you", 256, 398);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
