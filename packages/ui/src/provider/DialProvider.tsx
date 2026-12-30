import * as React from "react";
import { dialAudio, type TactileSoundKind } from "../lib/audio";
import { cn } from "../lib/cn";
import type {
  DialDensity,
  DialMode,
  DialTactileFeel,
  DialTheme,
} from "../lib/types";

export interface DialContextValue {
  theme: DialTheme;
  setTheme: (theme: DialTheme) => void;
  mode: DialMode;
  setMode: (mode: DialMode) => void;
  toggleMode: () => void;
  density: DialDensity;
  setDensity: (density: DialDensity) => void;
  tactileFeel: DialTactileFeel;
  setTactileFeel: (feel: DialTactileFeel) => void;
  sound: boolean;
  setSound: (sound: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (reduced: boolean) => void;
  playSound: (kind: TactileSoundKind, normalizedValue?: number) => void;
}

const DialContext = React.createContext<DialContextValue | null>(null);

export interface DialProviderProps {
  children: React.ReactNode;
  defaultTheme?: DialTheme;
  theme?: DialTheme;
  onThemeChange?: (theme: DialTheme) => void;
  defaultMode?: DialMode;
  mode?: DialMode;
  onModeChange?: (mode: DialMode) => void;
  defaultDensity?: DialDensity;
  density?: DialDensity;
  onDensityChange?: (density: DialDensity) => void;
  defaultTactileFeel?: DialTactileFeel;
  tactileFeel?: DialTactileFeel;
  onTactileFeelChange?: (feel: DialTactileFeel) => void;
  defaultSound?: boolean;
  sound?: boolean;
  onSoundChange?: (sound: boolean) => void;
  defaultReducedMotion?: boolean;
  reducedMotion?: boolean;
  /**
   * "root" syncs data-dial-* attributes onto document.documentElement (default).
   * "self" isolates attributes on a wrapper div — ideal for multi-era comparison stages.
   */
  target?: "root" | "self";
  className?: string;
}

export function DialProvider({
  children,
  defaultTheme = "rams",
  theme: controlledTheme,
  onThemeChange,
  defaultMode = "light",
  mode: controlledMode,
  onModeChange,
  defaultDensity = "comfortable",
  density: controlledDensity,
  onDensityChange,
  defaultTactileFeel = "crisp",
  tactileFeel: controlledFeel,
  onTactileFeelChange,
  defaultSound = false,
  sound: controlledSound,
  onSoundChange,
  defaultReducedMotion,
  reducedMotion: controlledReducedMotion,
  target = "root",
  className,
}: DialProviderProps) {
  const [uncontrolledTheme, setUncontrolledTheme] = React.useState<DialTheme>(defaultTheme);
  const [uncontrolledMode, setUncontrolledMode] = React.useState<DialMode>(defaultMode);
  const [uncontrolledDensity, setUncontrolledDensity] = React.useState<DialDensity>(defaultDensity);
  const [uncontrolledFeel, setUncontrolledFeel] = React.useState<DialTactileFeel>(defaultTactileFeel);
  const [uncontrolledSound, setUncontrolledSound] = React.useState<boolean>(defaultSound);
  const [uncontrolledReducedMotion, setUncontrolledReducedMotion] = React.useState<boolean>(() => {
    if (defaultReducedMotion !== undefined) return defaultReducedMotion;
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });

  // Live-sync OS prefers-reduced-motion preference when not explicitly controlled
  React.useEffect(() => {
    if (
      controlledReducedMotion !== undefined ||
      defaultReducedMotion !== undefined ||
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => {
      setUncontrolledReducedMotion(event.matches);
    };
    setUncontrolledReducedMotion(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => {
      mq.removeEventListener?.("change", onChange);
    };
  }, [controlledReducedMotion, defaultReducedMotion]);

  const theme = controlledTheme ?? uncontrolledTheme;
  const mode = controlledMode ?? uncontrolledMode;
  const density = controlledDensity ?? uncontrolledDensity;
  const tactileFeel = controlledFeel ?? uncontrolledFeel;
  const sound = controlledSound ?? uncontrolledSound;
  const reducedMotion = controlledReducedMotion ?? uncontrolledReducedMotion;

  const setTheme = React.useCallback(
    (next: DialTheme) => {
      if (controlledTheme === undefined) setUncontrolledTheme(next);
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange],
  );

  const setMode = React.useCallback(
    (next: DialMode) => {
      if (controlledMode === undefined) setUncontrolledMode(next);
      onModeChange?.(next);
    },
    [controlledMode, onModeChange],
  );

  const toggleMode = React.useCallback(() => {
    setMode(mode === "light" ? "dark" : "light");
  }, [mode, setMode]);

  const setDensity = React.useCallback(
    (next: DialDensity) => {
      if (controlledDensity === undefined) setUncontrolledDensity(next);
      onDensityChange?.(next);
    },
    [controlledDensity, onDensityChange],
  );

  const setTactileFeel = React.useCallback(
    (next: DialTactileFeel) => {
      if (controlledFeel === undefined) setUncontrolledFeel(next);
      onTactileFeelChange?.(next);
    },
    [controlledFeel, onTactileFeelChange],
  );

  const setSound = React.useCallback(
    (next: boolean) => {
      if (controlledSound === undefined) setUncontrolledSound(next);
      onSoundChange?.(next);
    },
    [controlledSound, onSoundChange],
  );

  const setReducedMotion = React.useCallback(
    (next: boolean) => {
      if (controlledReducedMotion === undefined) setUncontrolledReducedMotion(next);
    },
    [controlledReducedMotion],
  );

  const playSound = React.useCallback(
    (kind: TactileSoundKind, normalizedValue = 0.5) => {
      if (!sound || reducedMotion) return;
      dialAudio.play(kind, normalizedValue);
    },
    [sound, reducedMotion],
  );

  React.useEffect(() => {
    if (target !== "root" || typeof document === "undefined") return;
    const el = document.documentElement;
    const prevTheme = el.getAttribute("data-dial-theme");
    const prevMode = el.getAttribute("data-dial-mode");
    const isSwitch = prevTheme !== null && (prevTheme !== theme || prevMode !== mode);
    let raf1 = 0;
    let raf2 = 0;

    if (isSwitch) {
      el.setAttribute("data-dial-theme-switching", "true");
    }

    el.setAttribute("data-dial-theme", theme);
    el.setAttribute("data-dial-mode", mode);
    el.setAttribute("data-dial-density", density);
    el.setAttribute("data-dial-feel", tactileFeel);
    el.setAttribute("data-dial-reduced-motion", String(reducedMotion));

    if (isSwitch && typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          el.removeAttribute("data-dial-theme-switching");
        });
      });
    } else if (isSwitch) {
      el.removeAttribute("data-dial-theme-switching");
    }

    return () => {
      if (raf1 && typeof window !== "undefined") window.cancelAnimationFrame(raf1);
      if (raf2 && typeof window !== "undefined") window.cancelAnimationFrame(raf2);
    };
  }, [target, theme, mode, density, tactileFeel, reducedMotion]);

  const value = React.useMemo<DialContextValue>(
    () => ({
      theme,
      setTheme,
      mode,
      setMode,
      toggleMode,
      density,
      setDensity,
      tactileFeel,
      setTactileFeel,
      sound,
      setSound,
      reducedMotion,
      setReducedMotion,
      playSound,
    }),
    [
      theme,
      setTheme,
      mode,
      setMode,
      toggleMode,
      density,
      setDensity,
      tactileFeel,
      setTactileFeel,
      sound,
      setSound,
      reducedMotion,
      setReducedMotion,
      playSound,
    ],
  );

  if (target === "self") {
    return (
      <DialContext.Provider value={value}>
        <div
          data-dial-theme={theme}
          data-dial-mode={mode}
          data-dial-density={density}
          data-dial-feel={tactileFeel}
          data-dial-reduced-motion={String(reducedMotion)}
          className={cn("dial-chassis", className)}
        >
          {children}
        </div>
      </DialContext.Provider>
    );
  }

  return <DialContext.Provider value={value}>{children}</DialContext.Provider>;
}

const FALLBACK_CONTEXT: DialContextValue = {
  theme: "rams",
  setTheme: () => {},
  mode: "light",
  setMode: () => {},
  toggleMode: () => {},
  density: "comfortable",
  setDensity: () => {},
  tactileFeel: "crisp",
  setTactileFeel: () => {},
  sound: false,
  setSound: () => {},
  reducedMotion: false,
  setReducedMotion: () => {},
  playSound: () => {},
};

export function useDial(): DialContextValue {
  const ctx = React.useContext(DialContext);
  return ctx ?? FALLBACK_CONTEXT;
}
