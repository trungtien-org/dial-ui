#!/usr/bin/env node
const presetArgIdx = process.argv.indexOf("--preset");
const preset = presetArgIdx !== -1 && process.argv[presetArgIdx + 1] ? process.argv[presetArgIdx + 1] : "bass-acid";

const PRESETS = {
  "bass-acid": { waveform: "sawtooth", frequency: 2.2, modulation: 0.45, cutoff: 1200, bpm: 126 },
  "fm-bell": { waveform: "fm", frequency: 4.5, modulation: 0.82, cutoff: 4200, bpm: 108 },
  "ambient-drone": { waveform: "triangle", frequency: 1.4, modulation: 0.28, cutoff: 880, bpm: 76 },
  "clock-arp": { waveform: "square", frequency: 3.2, modulation: 0.35, cutoff: 2400, bpm: 132 },
};

const spec = PRESETS[preset] || PRESETS["bass-acid"];
console.log(JSON.stringify({ preset, ...spec }, null, 2));
