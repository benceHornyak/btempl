// Short mechanical Foley cues synthesized from noise, resonances and impacts.
import { writeFileSync } from "node:fs";

const rate = 48000;
const samples = new Float32Array(rate * 29.5);
let seed = 41;
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function cue(frame, duration, signal) {
  const offset = Math.round((frame * rate) / 30);
  for (let i = 0; i < duration * rate; i++)
    samples[offset + i] += signal(i / rate);
}
const wave = (cycles) => Math.sin(2 * Math.PI * cycles);
function stamp(frame, gain) {
  cue(
    frame,
    1.3,
    (t) =>
      gain *
      (0.54 * wave(48 * t + 2.7 * (1 - Math.exp(-43 * t))) * Math.exp(-5 * t) +
        0.3 * wave(108 * t) * Math.exp(-14 * t) +
        0.27 * noise() * Math.exp(-72 * t)),
  );
}
function click(frame, gain) {
  cue(
    frame,
    0.1,
    (t) =>
      gain *
      (noise() * 0.54 + wave(t * 1234) * 0.26 + wave(t * 676) * 0.2) *
      Math.exp(-94 * t),
  );
  cue(
    frame + 0.85,
    0.08,
    (t) => gain * 0.4 * (noise() + wave(t * 442)) * Math.exp(-140 * t),
  );
}
function swipe(frame) {
  let low = 0,
    high = 0;
  cue(frame - 10, 0.64, (t) => {
    const power = Math.exp(-((t - 0.31) ** 2) * 90);
    const n = noise();
    low += 0.032 * (n - low);
    high += (0.06 + 0.18 * power) * (n - high);
    return power * (low * 0.67 + high * 0.18);
  });
}
for (const cut of [120, 270, 343, 435, 520, 705, 795]) {
  swipe(cut);
  stamp(cut, cut === 435 || cut === 795 ? 0.98 : 0.56);
}
for (const frame of [1, 41, 169, 189, 385, 470, 809]) stamp(frame, 0.7);
for (const frame of [
  12, 16, 27, 125, 128, 131, 134, 137, 204, 280, 299, 351, 403, 543, 557, 571,
  622, 628, 634, 640, 717, 735, 753, 818,
])
  click(frame, 0.47);
const wav = Buffer.alloc(44 + samples.length * 2);
wav.write("RIFF");
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(samples.length * 2, 40);
samples.forEach((value, i) =>
  wav.writeInt16LE(Math.round(27200 * Math.tanh(value * 1.9)), 44 + 2 * i),
);
writeFileSync("public/foley.wav", wav);
