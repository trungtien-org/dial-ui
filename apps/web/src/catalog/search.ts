import type { CatalogCategory, ShowcaseEntry } from "./types";

const CATEGORY_TERMS: Record<CatalogCategory, string[]> = {
  "base-form": ["base", "ui", "form", "input", "control", "bieu mau", "co ban"],
  "overlay-nav": ["overlay", "navigation", "nav", "menu", "modal", "dieu huong"],
  hardware: ["hardware", "synth", "analog", "audio", "instrument", "phan cung", "nhac cu"],
  "data-ops": ["data", "ops", "chart", "table", "telemetry", "du lieu", "van hanh"],
  "ai-dev": ["ai", "dev", "agent", "prompt", "terminal", "code", "lap trinh"],
  "workspace-saas": ["workspace", "saas", "app", "shell", "khong gian"],
};

/**
 * Hardware & UI search aliases so developers searching competitor or domain
 * terminology immediately find the matching dial-ui component.
 */
export const CATALOG_ALIASES: Record<string, string[]> = {
  "patch-cable-board": ["patchbay", "patch bay", "signalrouter", "signal router", "eurorack", "cv", "cable", "modular"],
  "vu-meter": ["levelmeter", "level meter", "peakmeter", "peak meter", "db meter", "needle", "calibrationgauge"],
  "spectrum-analyzer": ["frequencyanalyzer", "frequency analyzer", "fft", "rta", "eq visualizer", "audio spectrum"],
  "oscilloscope-canvas": ["scope", "crt", "waveform", "lissajous", "phosphor", "frequencyanalyzer"],
  "rotary-knob": ["knob", "dial", "potentiometer", "encoder", "rotary", "num xoay"],
  "detent-fader": ["fader", "slider", "mixer fader", "thanh truot"],
  "channel-strip": ["mixer", "mixing console", "console strip", "daw channel", "mute solo", "fader strip"],
  "transport-bar": ["transport", "daw", "play stop rec", "timecode", "tap tempo", "metronome"],
  "modulation-matrix": ["modmatrix", "mod matrix", "routing matrix", "synth routing", "signalrouter", "lfo matrix"],
  "xy-pad": ["xypad", "kaoss", "joystick", "vector pad", "2d pad", "modulation pad"],
  "field-recorder": ["tp-7", "tp7", "tape", "recorder", "reel", "memo", "may ghi am"],
  "step-sequencer": ["sequencer", "drum machine", "arp", "16 step", "pattern"],
  "toggle-guard-switch": ["safety switch", "missile switch", "avionics switch", "arm switch", "guard"],
  "data-flow": ["signalrouter", "signal router", "pipeline", "node graph", "flow"],
  "segmented-control": ["segmented", "segmentedswitch", "radio pills", "tab switch"],
  "number-stepper": ["stepper", "precisionstepper", "counter", "spinbutton", "bpm"],
  "status-dot": ["statusled", "led", "indicator", "online dot"],
  callout: ["techcallout", "notice", "banner", "admonition"],
  "copy-field": ["copy", "clipboard", "install command", "serial"],
  "inline-edit": ["rename", "editable text", "scribble strip"],
  rating: ["signalrating", "stars", "gain bars"],
  sparkline: ["oscsparkline", "mini chart", "trendline"],
  "slide-to-confirm": ["safetyslideswitch", "swipe confirm", "interlock"],
  "color-swatch-picker": ["swatch", "color picker", "finish"],
  "empty-state": ["placeholder", "standby", "no results"],
  dialog: ["modal", "popup"],
  drawer: ["bottom sheet", "slide over"],
  sheet: ["side panel", "slide over"],
  "command-menu": ["cmdk", "command palette", "quick search"],
  combobox: ["autocomplete", "searchable select"],
  "dropdown-menu": ["menu", "actions menu"],
  "dial-provider": ["provider", "theme provider", "context", "audio", "foundation"],
  "dial-icons": ["icons", "svg", "vector icons", "foundation"],
};

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function compact(raw: string): string {
  return normalize(raw).replace(/[^a-z0-9]/g, "");
}

/**
 * Score an entry against a search query strictly following priority order:
 * 1. Exact name/slug match
 * 2. Near (prefix / word / substring) name/slug match
 * 3. Alias match
 * 4. Category / group match
 * 5. Description match (EN / VI)
 * Returns 0 if no match.
 */
export function scoreCatalogEntry(entry: ShowcaseEntry, rawQuery: string): number {
  const q = normalize(rawQuery);
  if (!q) return 1;
  const qCompact = compact(rawQuery);

  const slugNorm = normalize(entry.slug);
  const slugCompact = compact(entry.slug);
  const titleNorm = normalize(entry.title);
  const titleCompact = compact(entry.title);

  // 1. Exact match on name or slug
  if (
    slugNorm === q ||
    titleNorm === q ||
    (qCompact.length > 0 && (slugCompact === qCompact || titleCompact === qCompact))
  ) {
    return 1000;
  }

  // 2. Near name/slug match: prefix > word-boundary > substring
  if (
    slugNorm.startsWith(q) ||
    titleNorm.startsWith(q) ||
    (qCompact.length > 0 && (slugCompact.startsWith(qCompact) || titleCompact.startsWith(qCompact)))
  ) {
    return 820;
  }

  const slugWords = slugNorm.split("-");
  if (slugWords.some((w) => w === q || w.startsWith(q))) {
    return 720;
  }

  if (
    slugNorm.includes(q) ||
    titleNorm.includes(q) ||
    (qCompact.length >= 2 && (slugCompact.includes(qCompact) || titleCompact.includes(qCompact)))
  ) {
    return 620;
  }

  // 3. Alias match
  const aliases = CATALOG_ALIASES[entry.slug] ?? [];
  for (const alias of aliases) {
    const aNorm = normalize(alias);
    const aCompact = compact(alias);
    if (aNorm === q || (qCompact.length > 0 && aCompact === qCompact)) {
      return 520;
    }
    if (aNorm.startsWith(q) || (qCompact.length > 0 && aCompact.startsWith(qCompact))) {
      return 460;
    }
    if (aNorm.includes(q) || (qCompact.length >= 2 && aCompact.includes(qCompact))) {
      return 400;
    }
  }

  // 4. Group / category / type match
  const catTerms = [...CATEGORY_TERMS[entry.category], entry.category, entry.type];
  if (catTerms.some((term) => term === q || term.startsWith(q) || term.includes(q))) {
    return 260;
  }

  // 5. Description match (EN / VI)
  const descEn = normalize(entry.descEn);
  const descVi = normalize(entry.descVi);
  if (descEn.includes(q) || descVi.includes(q)) {
    return 140;
  }

  return 0;
}

export function searchCatalogEntries(entries: ShowcaseEntry[], rawQuery: string): ShowcaseEntry[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return entries;

  const scored: Array<{ entry: ShowcaseEntry; score: number; index: number }> = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    const score = scoreCatalogEntry(entry, trimmed);
    if (score > 0) {
      scored.push({ entry, score, index: i });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.entry.slug.length !== b.entry.slug.length) {
      return a.entry.slug.length - b.entry.slug.length;
    }
    return a.index - b.index;
  });

  return scored.map((s) => s.entry);
}
