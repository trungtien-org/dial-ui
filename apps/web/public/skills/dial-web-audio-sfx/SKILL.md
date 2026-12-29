---
name: dial-web-audio-sfx
description: Use dial-ui's zero-asset procedural Web Audio engine for rotary detents, mechanical toggles, safety guard flips, patch jack clicks, and analog synth voices.
---

# Zero-Asset Web Audio Mechanical Acoustics

- Call `const { playSound } = useDial();` inside components rather than instantiating `AudioContext` directly.
- `playSound` automatically respects `<DialProvider sound={false} />` and `reducedMotion={true}`, and is 100% SSR-safe.
- Sound kinds: `"detent"`, `"toggle-on"`, `"toggle-off"`, `"guard-open"`, `"guard-close"`, `"patch-in"`, `"patch-out"`, `"click"`.
