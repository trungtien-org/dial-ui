# `@trungtien-org/dial-ui` (`v2.4.0`)

Tactile Hardware, Industrial Design & Analog Synth Component Library for React 19 & Tailwind CSS v4.

One unified, accessible non-pixel API switching cleanly across **5 industrial eras** (`rams`, `field`, `eurorack`, `avionics`, `oscilloscope`) × **Light & Dark modes** — featuring stationary studio metallic lighting on `RotaryKnob`, sculpted dual-bevel concave `DetentFader` with mouse-wheel parity, `FieldRecorder` with brushed platter & `0.5x/1x/1.5x` tape speed, drag-to-patch `PatchCableBoard` with animated CV signal pulses, `XYPad`, `ChannelStrip`, `TransportBar`, `ModulationMatrix`, zero-asset procedural Web Audio acoustics, 66 `@base-ui/react` primitives & tactile micro-components, 49 hardware & app blocks, and 71 precision 24×24 technical vector SVG icons.

**[Live Showcase (EN / VI)](https://trungtien-org.github.io/dial-ui/)** · **[Component Docs](https://trungtien-org.github.io/dial-ui/docs/rotary-knob)** · **[Registry JSON](https://trungtien-org.github.io/dial-ui/r/registry.json)** · **[CHANGELOG](../../CHANGELOG.md)**

---

## Recommended Installation (Works Immediately via `shadcn` Registry)

Every component ships as a real `shadcn`-compatible Registry JSON with full-URL `registryDependencies` and standard `@/components/ui/dial/*` & `@/lib/dial/*` aliases:

```bash
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/dial-provider.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/rotary-knob.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/detent-fader.json
npx shadcn@latest add https://trungtien-org.github.io/dial-ui/r/field-recorder.json
```

Import the hardware stylesheet once in your global CSS (`src/index.css`):

```css
@import "tailwindcss";
@import "./styles/dial/index.css";
```

---

## Standalone Package Usage (`@trungtien-org/dial-ui`)

> **Distribution status:** `@trungtien-org/dial-ui` (`v2.4.0`) is currently distributed via **GitHub source / local tarball (`npm pack`)** and has **not yet been published to `npmjs.org`**.

```tsx
import {
  DialProvider,
  RotaryKnob,
  DetentFader,
  FieldRecorder,
  OscilloscopeCanvas,
} from "@trungtien-org/dial-ui";
import { DialKnobIcon } from "@trungtien-org/dial-ui/icons";
import "@trungtien-org/dial-ui/styles.css";

export function App() {
  return (
    <DialProvider defaultTheme="field" defaultMode="dark" defaultSound>
      <RotaryKnob label="CUTOFF" defaultValue={65} detents={11} unit="%" />
      <DetentFader label="MASTER" defaultValue={75} detentValue={75} unit="%" />
      <FieldRecorder />
      <OscilloscopeCanvas waveform="fm" frequency={2.6} />
      <DialKnobIcon size={20} />
    </DialProvider>
  );
}
```

## Exports

- `@trungtien-org/dial-ui` — `DialProvider`, `useDial`, `dialAudio`, physics utilities, 66 Base UI primitives & tactile micro-components, 49 hardware & app blocks.
- `@trungtien-org/dial-ui/icons` — 71 precision 24×24 technical vector SVG icons & `DIAL_ICONS` map.
- `@trungtien-org/dial-ui/styles.css` — Minified core `--dial-*` tokens, hardware surface primitives, and all 5 themes × Light/Dark.

## License

MIT © 2026 [trungtien-org](https://github.com/trungtien-org). See [LICENSE](./LICENSE).
