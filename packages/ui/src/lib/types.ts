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
  modelCode: string;
  nativeMode: DialMode;
  era: string;
  eraVi: string;
  tagline: string;
  taglineVi: string;
}

export const DIAL_THEME_META: Record<DialTheme, DialThemeMeta> = {
  rams: {
    id: "rams",
    name: "Rams",
    modelCode: "SK-4 / ET-66",
    nativeMode: "light",
    era: "Braun 1960s Industrial",
    eraVi: "Công nghiệp Braun thập niên 1960",
    tagline: "Warm matte aluminum, perforated speaker grille, ET-66 pill keys & signal orange.",
    taglineVi: "Nhôm sơn lì ấm, lưới lỗ loa chấm tròn, phím viên nang ET-66 & cam tín hiệu.",
  },
  field: {
    id: "field",
    name: "Field",
    modelCode: "OP-1 FIELD",
    nativeMode: "light",
    era: "Portable CNC & OLED",
    eraVi: "Nhôm CNC & màn OLED",
    tagline: "Flat CNC aluminum slab, flush true-black OLED glass & 4 color-coded OP-1 encoders.",
    taglineVi: "Tấm nhôm tiện CNC phẳng mịn, cửa sổ OLED đen sâu & 4 vòng encoder mã hóa màu.",
  },
  eurorack: {
    id: "eurorack",
    name: "Eurorack",
    modelCode: "3U-RACK 84HP",
    nativeMode: "dark",
    era: "3U Modular Synth Rack",
    eraVi: "Tủ Synth Mô-đun 3U",
    tagline: "Horizontal brushed metal faceplates, 4 slotted corner screws, 3.5mm jacks & amber LEDs.",
    taglineVi: "Mặt nhôm phay xước ngang, 4 ốc vít góc, jack 3.5mm dây nối & LED hổ phách.",
  },
  avionics: {
    id: "avionics",
    name: "Avionics",
    modelCode: "MFD-900 HUD",
    nativeMode: "dark",
    era: "Glass Cockpit & HUD",
    eraVi: "Buồng lái MFD & HUD",
    tagline: "45° chamfered tactical bezels, HUD corner brackets, caution hazard stripes & NVIS emerald.",
    taglineVi: "Viền vát chéo 45°, ngoặc ngắm HUD, sọc cảnh báo vàng-đen & xanh lục NVIS.",
  },
  oscilloscope: {
    id: "oscilloscope",
    name: "Oscilloscope",
    modelCode: "TEK-2465 CRT",
    nativeMode: "dark",
    era: "CRT Phosphor Vector Lab",
    eraVi: "Máy đo CRT Phosphor Vector",
    tagline: "Curved CRT glass bezels, 10×8 luminous graticules & silky P31 phosphor vector bloom.",
    taglineVi: "Khung kính CRT bo cong, lưới chia độ 10×8 & hào quang vector phosphor P31 mượt.",
  },
};
