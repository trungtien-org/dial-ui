export type DialTheme = "rams" | "field" | "eurorack" | "avionics" | "oscilloscope";
export type DialMode = "light" | "dark";
export type DialDensity = "compact" | "comfortable" | "spacious";
export type DialTactileFeel = "crisp" | "heavy" | "smooth";

export const DIAL_THEMES: readonly DialTheme[] = [
  "rams",
  "field",
  "eurorack",
  "avionics",
  "oscilloscope",
] as const;

export const DIAL_MODES: readonly DialMode[] = ["light", "dark"] as const;
export const DIAL_DENSITIES: readonly DialDensity[] = [
  "compact",
  "comfortable",
  "spacious",
] as const;
export const DIAL_TACTILE_FEELS: readonly DialTactileFeel[] = [
  "crisp",
  "heavy",
  "smooth",
] as const;

export interface DialThemeMeta {
  id: DialTheme;
  name: string;
  era: string;
  eraVi: string;
  tagline: string;
  taglineVi: string;
}

export const DIAL_THEME_META: Record<DialTheme, DialThemeMeta> = {
  rams: {
    id: "rams",
    name: "Rams",
    era: "Braun 1960s Industrial",
    eraVi: "Công nghiệp Braun thập niên 1960",
    tagline: "Matte warm aluminum, perforated speaker grids, signal orange functionalism.",
    taglineVi: "Nhôm xước ấm, lưới lỗ loa chấm tròn, nút nhấn cam chức năng tối giản.",
  },
  field: {
    id: "field",
    name: "Field",
    era: "Portable Synth & OLED",
    eraVi: "Synth di động & màn OLED",
    tagline: "Bead-blasted aluminum, flush deep OLED readouts, 4 color-coded encoders.",
    taglineVi: "Nhôm phun cát mịn, màn OLED đen sâu, 4 núm xoay mã hóa màu sắc.",
  },
  eurorack: {
    id: "eurorack",
    name: "Eurorack",
    era: "3U Modular Synth Rack",
    eraVi: "Tủ Synth Mô-đun 3U",
    tagline: "Brushed anodized faceplates, corner hex screws, 3.5mm patch jacks & LEDs.",
    taglineVi: "Mặt nhôm anod xước, ốc lục giác góc, jack 3.5mm dây võng & đèn LED.",
  },
  avionics: {
    id: "avionics",
    name: "Avionics",
    era: "Glass Cockpit & MFD",
    eraVi: "Buồng lái & Màn hình MFD",
    tagline: "Guarded safety toggles, NVIS emerald HUD & Master Caution amber indicators.",
    taglineVi: "Công tắc nắp bảo vệ, chỉ thị HUD xanh lục & cảnh báo hổ phách chính xác.",
  },
  oscilloscope: {
    id: "oscilloscope",
    name: "Oscilloscope",
    era: "CRT Phosphor Vector Lab",
    eraVi: "Máy đo CRT Phosphor Vector",
    tagline: "Smooth P31 phosphor vector traces, luminous bloom & 10×8 lab graticules.",
    taglineVi: "Đường sóng vector phosphor mượt phát sáng nhẹ & lưới chia độ kỹ thuật.",
  },
};
