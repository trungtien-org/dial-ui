---
name: dial-tactile-knobs
description: Design accessible, tactile RotaryKnob, DetentFader, and EncoderBank controls with vertical drag, mouse wheel, Shift fine-tune, double-click reset, and keyboard ARIA slider support.
---

# Tactile Knobs & Console Faders

- Use `detents={5}` or `detents={11}` on `<RotaryKnob />` for stepped selectors; omit `detents` for continuous frequency/gain sweeps.
- Pair `<EncoderBank />` with 4 color-coded parameters (`accent`, `accent-2`, `accent-3`, `accent-4`) to mirror Teenage Engineering Field workflows.
- Always provide clear `label`, `unit`, `min`, `max`, and `step` so screen readers announce exact `aria-valuetext`.
