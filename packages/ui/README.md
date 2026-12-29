# `@trungtien-org/dial-ui` (v2.2.0)

Tactile Hardware, Industrial Design & Analog Synth Component Library for React 19 & Tailwind CSS v4.

One unified non-pixel API switching cleanly across 5 industrial eras (`rams`, `field`, `eurorack`, `avionics`, `oscilloscope`) × Light/Dark modes, with rotary detent & catenary cable physics, zero-asset procedural Web Audio acoustics, 54 accessible `@base-ui/react` primitives, 45 hardware & studio blocks (including `FieldRecorder`, `RotaryKnob`, `DetentFader`, `ToggleGuardSwitch`, `OscilloscopeCanvas`, `PatchCableBoard`), and 71 technical vector SVG icons.

## Recommended Installation (Works Immediately via shadcn Registry)

```bash
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/dial-provider.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/field-recorder.json
```

## Standalone Package (`@trungtien-org/dial-ui`)

> Note: `@trungtien-org/dial-ui` is currently distributed via GitHub source / local tarball (`npm pack`) and is not yet published to `npmjs.org`.

```tsx
import { DialProvider, RotaryKnob, FieldRecorder, OscilloscopeCanvas } from "@trungtien-org/dial-ui";
import "@trungtien-org/dial-ui/styles.css";

export function App() {
  return (
    <DialProvider defaultTheme="field" defaultMode="dark">
      <RotaryKnob label="CUTOFF" defaultValue={65} detents={11} unit="%" />
      <FieldRecorder />
      <OscilloscopeCanvas waveform="fm" frequency={2.6} />
    </DialProvider>
  );
}
```
