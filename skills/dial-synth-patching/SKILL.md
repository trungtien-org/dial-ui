---
name: dial-synth-patching
description: Wire Eurorack PatchCableBoard catenary cables, StepSequencer, and OscilloscopeCanvas together and generate deterministic patch presets.
---

# Eurorack Patching & Vector Oscilloscope

Generate a ready-to-use patch specification:
```bash
node skills/dial-synth-patching/scripts/patch-spec.mjs --preset fm-bell
```
Supported presets: `bass-acid`, `fm-bell`, `ambient-drone`, `clock-arp`.
