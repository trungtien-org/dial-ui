import * as React from "react";
import { cn } from "../lib/cn";

export interface DialIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

function createIcon(
  displayName: string,
  renderPaths: () => React.ReactNode,
): React.FC<DialIconProps> {
  const Icon: React.FC<DialIconProps> = ({
    size = 18,
    strokeWidth = 1.75,
    className,
    ...props
  }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      {renderPaths()}
    </svg>
  );
  Icon.displayName = displayName;
  return Icon;
}

export const DialKnobIcon = createIcon("DialKnobIcon", () => (
  <>
    <circle cx="12" cy="13" r="7" />
    <path d="M12 13l3.5-3.5" />
    <path d="M5 19.5A9.5 9.5 0 1 1 19 19.5" strokeDasharray="2 2.5" />
  </>
));

export const FaderIcon = createIcon("FaderIcon", () => (
  <>
    <line x1="6" y1="3" x2="6" y2="21" />
    <rect x="3.5" y="12" width="5" height="4" rx="1" fill="currentColor" fillOpacity="0.18" />
    <line x1="12" y1="3" x2="12" y2="21" />
    <rect x="9.5" y="6" width="5" height="4" rx="1" fill="currentColor" fillOpacity="0.18" />
    <line x1="18" y1="3" x2="18" y2="21" />
    <rect x="15.5" y="14" width="5" height="4" rx="1" fill="currentColor" fillOpacity="0.18" />
  </>
));

export const ToggleSwitchIcon = createIcon("ToggleSwitchIcon", () => (
  <>
    <rect x="3" y="7" width="18" height="10" rx="5" />
    <circle cx="16" cy="12" r="3" fill="currentColor" />
    <line x1="8" y1="10" x2="8" y2="14" />
  </>
));

export const GuardSwitchIcon = createIcon("GuardSwitchIcon", () => (
  <>
    <path d="M6 19h12v-5a6 6 0 0 0-12 0v5Z" />
    <path d="M12 14V5" />
    <circle cx="12" cy="4.5" r="1.5" fill="currentColor" />
    <path d="M4 19h16" />
  </>
));

export const OscilloscopeIcon = createIcon("OscilloscopeIcon", () => (
  <>
    <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
    <path d="M5 12h2.5l2-4.5 3 9 2.5-6 1.5 1.5H19" />
  </>
));

export const SineWaveIcon = createIcon("SineWaveIcon", () => (
  <path d="M2 12c2.2-6 4.8-6 7 0s4.8 6 7 0 4.5-6 6 0" />
));

export const SquareWaveIcon = createIcon("SquareWaveIcon", () => (
  <path d="M2 12h3V6h5v12h5V6h4v6h3" />
));

export const SawWaveIcon = createIcon("SawWaveIcon", () => (
  <path d="M2 16l6-9v9l6-9v9l6-9v9" />
));

export const TriangleWaveIcon = createIcon("TriangleWaveIcon", () => (
  <path d="M2 15l4-7 4 7 4-7 4 7 4-7" />
));

export const PatchCableIcon = createIcon("PatchCableIcon", () => (
  <>
    <circle cx="6" cy="7" r="2.5" />
    <circle cx="18" cy="7" r="2.5" />
    <path d="M6 9.5C6 18 18 18 18 9.5" />
  </>
));

export const JackPlugIcon = createIcon("JackPlugIcon", () => (
  <>
    <polygon points="12,3 19.5,7.3 19.5,16.7 12,21 4.5,16.7 4.5,7.3" />
    <circle cx="12" cy="12" r="3.2" />
  </>
));

export const VuMeterIcon = createIcon("VuMeterIcon", () => (
  <>
    <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
    <path d="M6 15a7 7 0 0 1 12 0" />
    <path d="M12 16l3.5-6.5" />
  </>
));

export const RackScrewIcon = createIcon("RackScrewIcon", () => (
  <>
    <circle cx="12" cy="12" r="8" />
    <line x1="7.5" y1="7.5" x2="16.5" y2="16.5" />
    <circle cx="12" cy="12" r="2.5" />
  </>
));

export const PowerIcon = createIcon("PowerIcon", () => (
  <>
    <path d="M12 3v8" />
    <path d="M17.6 6.4a8 8 0 1 1-11.2 0" />
  </>
));

export const SignalIcon = createIcon("SignalIcon", () => (
  <>
    <path d="M4 18v-3" />
    <path d="M9 18v-6" />
    <path d="M14 18V9" />
    <path d="M19 18V5" />
  </>
));

export const RadarIcon = createIcon("RadarIcon", () => (
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4.5" strokeDasharray="2 2" />
    <path d="M12 12l6.2-6.2" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </>
));

export const CompassIcon = createIcon("CompassIcon", () => (
  <>
    <circle cx="12" cy="12" r="9" />
    <polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" />
  </>
));

export const GaugeIcon = createIcon("GaugeIcon", () => (
  <>
    <path d="M4.5 17a9 9 0 1 1 15 0" />
    <path d="M12 14l4-5" />
    <circle cx="12" cy="14" r="1.5" fill="currentColor" />
  </>
));

export const CpuIcon = createIcon("CpuIcon", () => (
  <>
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
    <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
  </>
));

export const TerminalIcon = createIcon("TerminalIcon", () => (
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 10l3 2.5L7 15" />
    <line x1="12" y1="15" x2="17" y2="15" />
  </>
));

export const SpeakerIcon = createIcon("SpeakerIcon", () => (
  <>
    <rect x="5" y="3" width="14" height="18" rx="2" />
    <circle cx="12" cy="14" r="3.5" />
    <circle cx="12" cy="7.5" r="1.2" fill="currentColor" />
  </>
));

export const VolumeIcon = createIcon("VolumeIcon", () => (
  <>
    <polygon points="4,9 8.5,9 13,5 13,19 8.5,15 4,15" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7" />
    <path d="M19 6a8.5 8.5 0 0 1 0 12" />
  </>
));

export const MuteIcon = createIcon("MuteIcon", () => (
  <>
    <polygon points="4,9 8.5,9 13,5 13,19 8.5,15 4,15" />
    <path d="M16.5 9.5l4.5 5M21 9.5l-4.5 5" />
  </>
));

export const SunIcon = createIcon("SunIcon", () => (
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
  </>
));

export const MoonIcon = createIcon("MoonIcon", () => (
  <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
));

export const GlobeIcon = createIcon("GlobeIcon", () => (
  <>
    <circle cx="12" cy="12" r="9" />
    <ellipse cx="12" cy="12" rx="4" ry="9" />
    <line x1="3.5" y1="9" x2="20.5" y2="9" />
    <line x1="3.5" y1="15" x2="20.5" y2="15" />
  </>
));

export const PlayIcon = createIcon("PlayIcon", () => (
  <polygon points="6,4.5 19.5,12 6,19.5" fill="currentColor" fillOpacity="0.2" />
));

export const PauseIcon = createIcon("PauseIcon", () => (
  <>
    <rect x="6" y="4.5" width="4" height="15" rx="1" />
    <rect x="14" y="4.5" width="4" height="15" rx="1" />
  </>
));

export const StopIcon = createIcon("StopIcon", () => (
  <rect x="5.5" y="5.5" width="13" height="13" rx="1.5" fill="currentColor" fillOpacity="0.2" />
));

export const RecordIcon = createIcon("RecordIcon", () => (
  <>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="4" fill="currentColor" />
  </>
));

export const FilterIcon = createIcon("FilterIcon", () => (
  <>
    <path d="M3 17h6l4-10h8" />
    <circle cx="13" cy="7" r="2" fill="currentColor" />
  </>
));

export const SparkIcon = createIcon("SparkIcon", () => (
  <path d="M13 2L4.5 13.5H12L11 22l8.5-11.5H12L13 2Z" />
));

export const ShieldAlertIcon = createIcon("ShieldAlertIcon", () => (
  <>
    <path d="M12 3l8 3.5V12c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6.5L12 3Z" />
    <line x1="12" y1="8.5" x2="12" y2="13" />
    <circle cx="12" cy="16.2" r="0.8" fill="currentColor" />
  </>
));

export const LockIcon = createIcon("LockIcon", () => (
  <>
    <rect x="5" y="11" width="14" height="9.5" rx="2" />
    <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
  </>
));

export const UnlockIcon = createIcon("UnlockIcon", () => (
  <>
    <rect x="5" y="11" width="14" height="9.5" rx="2" />
    <path d="M8 11V7.5a4 4 0 0 1 7.6-1.6" />
  </>
));

export const CopyIcon = createIcon("CopyIcon", () => (
  <>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </>
));

export const CheckIcon = createIcon("CheckIcon", () => (
  <path d="M4.5 12.5l5 5 10-11" />
));

export const ChevronDownIcon = createIcon("ChevronDownIcon", () => (
  <path d="M6 9l6 6 6-6" />
));

export const ChevronRightIcon = createIcon("ChevronRightIcon", () => (
  <path d="M9 6l6 6-6 6" />
));

export const SearchIcon = createIcon("SearchIcon", () => (
  <>
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16" y2="16" />
  </>
));

export const SlidersIcon = createIcon("SlidersIcon", () => (
  <>
    <line x1="4" y1="6" x2="20" y2="6" />
    <circle cx="9" cy="6" r="2" fill="currentColor" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <circle cx="15" cy="12" r="2" fill="currentColor" />
    <line x1="4" y1="18" x2="20" y2="18" />
    <circle cx="11" cy="18" r="2" fill="currentColor" />
  </>
));

export const MenuIcon = createIcon("MenuIcon", () => (
  <>
    <line x1="4" y1="6.5" x2="20" y2="6.5" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17.5" x2="20" y2="17.5" />
  </>
));

export const CloseIcon = createIcon("CloseIcon", () => (
  <>
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </>
));

export const CodeIcon = createIcon("CodeIcon", () => (
  <>
    <path d="M8.5 7L3.5 12l5 5" />
    <path d="M15.5 7l5 5-5 5" />
    <line x1="13.5" y1="5" x2="10.5" y2="19" />
  </>
));

export const ExternalLinkIcon = createIcon("ExternalLinkIcon", () => (
  <>
    <path d="M14 4h6v6" />
    <line x1="10" y1="14" x2="20" y2="4" />
    <path d="M18 13v6a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H11" />
  </>
));

export const ChevronLeftIcon = createIcon("ChevronLeftIcon", () => (
  <path d="M15 6l-6 6 6 6" />
));

export const ChevronUpIcon = createIcon("ChevronUpIcon", () => (
  <path d="M6 15l6-6 6 6" />
));

export const PlusIcon = createIcon("PlusIcon", () => (
  <>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </>
));

export const MinusIcon = createIcon("MinusIcon", () => (
  <line x1="5" y1="12" x2="19" y2="12" />
));

export const CalendarIcon = createIcon("CalendarIcon", () => (
  <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" />
    <line x1="8" y1="3" x2="8" y2="6.5" />
    <line x1="16" y1="3" x2="16" y2="6.5" />
    <circle cx="8.5" cy="13.5" r="0.8" fill="currentColor" />
    <circle cx="12" cy="13.5" r="0.8" fill="currentColor" />
    <circle cx="15.5" cy="13.5" r="0.8" fill="currentColor" />
  </>
));

export const ClockIcon = createIcon("ClockIcon", () => (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </>
));

export const EyeIcon = createIcon("EyeIcon", () => (
  <>
    <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </>
));

export const EyeOffIcon = createIcon("EyeOffIcon", () => (
  <>
    <path d="M3 3l18 18" />
    <path d="M10.5 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16.5 16.5 0 0 1-3.2 4" />
    <path d="M6.4 8.2A16.5 16.5 0 0 0 2.5 12s3.5 6 9.5 6a9.6 9.6 0 0 0 3.7-.7" />
  </>
));

export const UploadIcon = createIcon("UploadIcon", () => (
  <>
    <path d="M12 15V4.5" />
    <path d="M7.5 9L12 4.5 16.5 9" />
    <path d="M4 16.5v2a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-2" />
  </>
));

export const DownloadIcon = createIcon("DownloadIcon", () => (
  <>
    <path d="M12 4.5V15" />
    <path d="M7.5 10.5L12 15l4.5-4.5" />
    <path d="M4 16.5v2a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-2" />
  </>
));

export const TrashIcon = createIcon("TrashIcon", () => (
  <>
    <path d="M4 7h16" />
    <path d="M9.5 7V4.5h5V7" />
    <path d="M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </>
));

export const RefreshIcon = createIcon("RefreshIcon", () => (
  <>
    <path d="M20 11a8 8 0 1 0 2 5.3" />
    <path d="M20 4.5V11h-6.5" />
  </>
));

export const BellIcon = createIcon("BellIcon", () => (
  <>
    <path d="M6 16.5V10a6 6 0 1 1 12 0v6.5l1.5 1.5h-15L6 16.5Z" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </>
));

export const FolderIcon = createIcon("FolderIcon", () => (
  <path d="M3.5 6.5A1.5 1.5 0 0 1 5 5h4.2l2 2.2H19A1.5 1.5 0 0 1 20.5 8.7v9.3A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18V6.5Z" />
));

export const FileCodeIcon = createIcon("FileCodeIcon", () => (
  <>
    <path d="M6 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V5A1.5 1.5 0 0 1 6 3.5Z" />
    <path d="M14 3.5v4h4" />
    <path d="M10 12.5L8 14.5l2 2" />
    <path d="M14 12.5l2 2-2 2" />
  </>
));

export const SendIcon = createIcon("SendIcon", () => (
  <>
    <polygon points="3.5,11.5 20.5,4 16.5,20 11.5,14.5" />
    <line x1="20.5" y1="4" x2="11.5" y2="14.5" />
  </>
));

export const LayersIcon = createIcon("LayersIcon", () => (
  <>
    <polygon points="12,3 21,7.5 12,12 3,7.5" />
    <path d="M3 12l9 4.5 9-4.5" />
    <path d="M3 16.5L12 21l9-4.5" />
  </>
));

export const GripIcon = createIcon("GripIcon", () => (
  <>
    <circle cx="9" cy="6" r="1.2" fill="currentColor" />
    <circle cx="15" cy="6" r="1.2" fill="currentColor" />
    <circle cx="9" cy="12" r="1.2" fill="currentColor" />
    <circle cx="15" cy="12" r="1.2" fill="currentColor" />
    <circle cx="9" cy="18" r="1.2" fill="currentColor" />
    <circle cx="15" cy="18" r="1.2" fill="currentColor" />
  </>
));

export const WifiIcon = createIcon("WifiIcon", () => (
  <>
    <path d="M3.5 9.5a12.5 12.5 0 0 1 17 0" />
    <path d="M6.8 13a8 8 0 0 1 10.4 0" />
    <path d="M10 16.3a3.5 3.5 0 0 1 4 0" />
    <circle cx="12" cy="19.5" r="1" fill="currentColor" />
  </>
));

export const KeyIcon = createIcon("KeyIcon", () => (
  <>
    <circle cx="8" cy="14" r="4" />
    <path d="M11 11l8.5-7.5" />
    <path d="M16 6.5l2.5 2.5" />
    <path d="M18.5 4.5l2 2" />
  </>
));

export const ThermometerIcon = createIcon("ThermometerIcon", () => (
  <>
    <path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a3.8 3.8 0 1 0 4 0Z" />
    <circle cx="12" cy="17.5" r="1.4" fill="currentColor" />
  </>
));

export const WindIcon = createIcon("WindIcon", () => (
  <>
    <path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5" />
    <path d="M3 12h15a2.5 2.5 0 1 1-2.5 2.5" />
    <path d="M3 16h8a2 2 0 1 1-2 2" />
  </>
));

export const CloudIcon = createIcon("CloudIcon", () => (
  <path d="M6.5 18h11a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.6 8.5 3.8 3.8 0 0 0 6.5 18Z" />
));

export const ArrowUpDownIcon = createIcon("ArrowUpDownIcon", () => (
  <>
    <path d="M8 5v14M4.5 8.5L8 5l3.5 3.5" />
    <path d="M16 19V5M12.5 15.5L16 19l3.5-3.5" />
  </>
));

export const SkipBackIcon = createIcon("SkipBackIcon", () => (
  <>
    <line x1="6" y1="5.5" x2="6" y2="18.5" />
    <polygon points="18,5.5 9,12 18,18.5" fill="currentColor" fillOpacity="0.18" />
  </>
));

export const SkipForwardIcon = createIcon("SkipForwardIcon", () => (
  <>
    <line x1="18" y1="5.5" x2="18" y2="18.5" />
    <polygon points="6,5.5 15,12 6,18.5" fill="currentColor" fillOpacity="0.18" />
  </>
));

export const DIAL_ICONS = {
  DialKnobIcon,
  FaderIcon,
  ToggleSwitchIcon,
  GuardSwitchIcon,
  OscilloscopeIcon,
  SineWaveIcon,
  SquareWaveIcon,
  SawWaveIcon,
  TriangleWaveIcon,
  PatchCableIcon,
  JackPlugIcon,
  VuMeterIcon,
  RackScrewIcon,
  PowerIcon,
  SignalIcon,
  RadarIcon,
  CompassIcon,
  GaugeIcon,
  CpuIcon,
  TerminalIcon,
  SpeakerIcon,
  VolumeIcon,
  MuteIcon,
  SunIcon,
  MoonIcon,
  GlobeIcon,
  PlayIcon,
  PauseIcon,
  StopIcon,
  RecordIcon,
  SkipBackIcon,
  SkipForwardIcon,
  FilterIcon,
  SparkIcon,
  ShieldAlertIcon,
  LockIcon,
  UnlockIcon,
  KeyIcon,
  CopyIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
  ChevronUpIcon,
  PlusIcon,
  MinusIcon,
  SearchIcon,
  SlidersIcon,
  MenuIcon,
  CloseIcon,
  CodeIcon,
  ExternalLinkIcon,
  CalendarIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  UploadIcon,
  DownloadIcon,
  TrashIcon,
  RefreshIcon,
  BellIcon,
  FolderIcon,
  FileCodeIcon,
  SendIcon,
  LayersIcon,
  GripIcon,
  WifiIcon,
  ThermometerIcon,
  WindIcon,
  CloudIcon,
  ArrowUpDownIcon,
} as const;

export type DialIconName = keyof typeof DIAL_ICONS;

export const DIAL_ICON_NAMES = Object.keys(DIAL_ICONS) as DialIconName[];

export const DIAL_ICON_CATEGORIES: Record<
  "hardware" | "waveforms" | "telemetry" | "transport" | "interface",
  readonly DialIconName[]
> = {
  hardware: [
    "DialKnobIcon",
    "FaderIcon",
    "ToggleSwitchIcon",
    "GuardSwitchIcon",
    "PatchCableIcon",
    "JackPlugIcon",
    "VuMeterIcon",
    "RackScrewIcon",
    "SpeakerIcon",
    "PowerIcon",
    "GripIcon",
    "LayersIcon",
  ],
  waveforms: [
    "OscilloscopeIcon",
    "SineWaveIcon",
    "SquareWaveIcon",
    "SawWaveIcon",
    "TriangleWaveIcon",
    "FilterIcon",
    "SignalIcon",
  ],
  telemetry: [
    "RadarIcon",
    "CompassIcon",
    "GaugeIcon",
    "CpuIcon",
    "TerminalIcon",
    "SparkIcon",
    "ShieldAlertIcon",
    "LockIcon",
    "UnlockIcon",
    "KeyIcon",
    "WifiIcon",
    "ThermometerIcon",
    "WindIcon",
    "CloudIcon",
    "ClockIcon",
  ],
  transport: [
    "PlayIcon",
    "PauseIcon",
    "StopIcon",
    "RecordIcon",
    "SkipBackIcon",
    "SkipForwardIcon",
    "VolumeIcon",
    "MuteIcon",
  ],
  interface: [
    "SunIcon",
    "MoonIcon",
    "GlobeIcon",
    "CopyIcon",
    "CheckIcon",
    "ChevronDownIcon",
    "ChevronRightIcon",
    "ChevronLeftIcon",
    "ChevronUpIcon",
    "PlusIcon",
    "MinusIcon",
    "SearchIcon",
    "SlidersIcon",
    "MenuIcon",
    "CloseIcon",
    "CodeIcon",
    "ExternalLinkIcon",
    "CalendarIcon",
    "EyeIcon",
    "EyeOffIcon",
    "UploadIcon",
    "DownloadIcon",
    "TrashIcon",
    "RefreshIcon",
    "BellIcon",
    "FolderIcon",
    "FileCodeIcon",
    "SendIcon",
    "ArrowUpDownIcon",
  ],
};
