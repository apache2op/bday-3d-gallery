/**
 * Creates a gentle, original placeholder "our song" so the museum has
 * something warm to play before you add your real track.
 * Run: node scripts/generate-audio.mjs
 */
import fs from "node:fs";
import path from "node:path";

const sampleRate = 44100;
const duration = 32;
const samples = sampleRate * duration;
const mix = new Float32Array(samples);

// A slow, warm progression. Frequencies are generated from MIDI note numbers.
const chords = [
  [53, 57, 60, 64, 67], // Fmaj9
  [48, 55, 59, 62, 64], // Cadd9
  [50, 53, 57, 60, 64], // Dm9
  [46, 53, 57, 60, 62], // Bbmaj9
];
const arpPattern = [2, 4, 1, 3, 0, 3, 4, 2];
const midiToHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const chordSeconds = 8;

function addTone(start, length, freq, gain, options = {}) {
  const { attack = 0.08, release = 2.2, harmonics = [1, 0.22, 0.08] } = options;
  const startSample = Math.floor(start * sampleRate);
  const endSample = Math.min(samples, Math.floor((start + length + release) * sampleRate));
  for (let i = startSample; i < endSample; i++) {
    const t = i / sampleRate - start;
    if (t < 0) continue;
    const attackEnv = Math.min(1, t / attack);
    const tail = t > length ? Math.max(0, 1 - (t - length) / release) : 1;
    const env = attackEnv * tail * (0.82 + 0.18 * Math.sin(t * 0.7));
    const wobble = 1 + 0.0018 * Math.sin(t * 4.3);
    let value = 0;
    for (let h = 0; h < harmonics.length; h++) {
      value += Math.sin(2 * Math.PI * freq * (h + 1) * wobble * t) * harmonics[h];
    }
    // A tiny bit of delay creates an intimate, room-like feel.
    mix[i] += value * env * gain;
    const delay = Math.floor(0.19 * sampleRate);
    if (i + delay < samples) mix[i + delay] += value * env * gain * 0.12;
  }
}

const chordGain = 0.024;
for (let c = 0; c < 4; c++) {
  const chordStart = c * chordSeconds;
  const chord = chords[c];
  for (let n = 0; n < chord.length; n++) {
    addTone(chordStart + n * 0.045, 7.7, midiToHz(chord[n]), chordGain, {
      attack: 0.45,
      release: 1.6,
      harmonics: [1, 0.16, 0.04],
    });
  }
  for (let a = 0; a < arpPattern.length; a++) {
    const note = chord[arpPattern[a]] + 12;
    addTone(chordStart + a * 1.0 + 0.13, 1.8, midiToHz(note), 0.034, {
      attack: 0.02,
      release: 2.4,
      harmonics: [1, 0.12, 0.03],
    });
  }
}

// A very quiet high shimmer to make the room feel softly lit.
for (let i = 0; i < 28; i++) {
  const start = 1.4 + i * 1.12;
  const note = [72, 76, 79, 81, 84][i % 5];
  addTone(start, 0.4, midiToHz(note), 0.007, {
    attack: 0.2,
    release: 2.6,
    harmonics: [1, 0.03],
  });
}

// Global gentle fade in/out so the loop never clicks.
for (let i = 0; i < samples; i++) {
  const t = i / sampleRate;
  const fade = Math.min(1, t / 1.8, (duration - t) / 2.2);
  mix[i] *= Math.max(0, fade) * 0.85;
}

let peak = 0;
for (const value of mix) peak = Math.max(peak, Math.abs(value));
const normalize = peak > 0 ? 0.55 / peak : 1;

const data = Buffer.alloc(samples * 2);
for (let i = 0; i < samples; i++) {
  const sample = Math.max(-1, Math.min(1, mix[i] * normalize));
  data.writeInt16LE(Math.round(sample * 32767), i * 2);
}

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

const output = path.resolve("public/assets/our-song.wav");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, Buffer.concat([header, data]));
console.log(`Wrote ${output} (${duration}s, original placeholder track)`);
