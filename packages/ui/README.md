# `dial-ui`

Tactile Hardware, Industrial Design & Analog Synth Component Library for React 19 & Tailwind CSS v4.

One unified non-pixel API switching cleanly across 5 industrial eras (`rams`, `field`, `eurorack`, `avionics`, `oscilloscope`) × Light/Dark modes, with rotary detent & catenary cable physics, zero-asset procedural Web Audio acoustics, 32 accessible `@base-ui/react` primitives, 15 signature tactile hardware blocks, and 45 technical vector SVG icons.

## Quick Start

```bash
npm install dial-ui
```

```tsx
import { DialProvider, RotaryKnob, ToggleGuardSwitch, OscilloscopeCanvas } from "dial-ui";
import "dial-ui/styles.css";

export function App() {
  return (
    <DialProvider defaultTheme="field" defaultMode="dark" defaultSound>
      <RotaryKnob label="CUTOFF" defaultValue={65} detents={11} unit="%" />
      <ToggleGuardSwitch label="MASTER ARM" />
      <OscilloscopeCanvas waveform="fm" frequency={2.6} />
    </DialProvider>
  );
}
```
