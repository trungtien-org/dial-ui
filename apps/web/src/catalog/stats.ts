import { DIAL_ICON_NAMES } from "dial-ui/icons";
import { ALL_SHOWCASE_ITEMS } from "./index";
import registryMeta from "./registry-meta.json";

interface MetaEntry {
  name: string;
  type: string;
}

const FOUNDATION_SLUGS = new Set(["dial-styles", "dial-provider", "dial-icons"]);

const metaValues = Object.values(registryMeta as Record<string, MetaEntry>);

const styleFoundationCount = metaValues.filter((i) => i.type === "registry:style").length;
const coreUiFoundationCount = metaValues.filter(
  (i) => i.type === "registry:ui" && FOUNDATION_SLUGS.has(i.name),
).length;
const registryUiTotal = metaValues.filter((i) => i.type === "registry:ui").length;
const uiComponentsCount = registryUiTotal - coreUiFoundationCount;
const blocksCount = metaValues.filter((i) => i.type === "registry:block").length;

export const INVENTORY_STATS = {
  /** Total items in apps/web/public/r/registry.json (styles + ui + blocks) */
  totalRegistryItems: metaValues.length,
  /** Interactive React items with live showcase demos (registry:ui + registry:block) */
  liveShowcaseCount: ALL_SHOWCASE_ITEMS.length,
  /** Foundation items: dial-styles (CSS) + dial-provider + dial-icons */
  foundationCount: styleFoundationCount + coreUiFoundationCount,
  styleFoundationCount,
  coreUiFoundationCount,
  /** Total registry:ui entries (includes dial-provider & dial-icons) */
  registryUiTotal,
  /** Standalone Base UI & Micro-Components (excluding dial-provider & dial-icons) */
  uiComponentsCount,
  /** Signature Tactile Hardware & App Blocks (registry:block) */
  blocksCount,
  /** 24x24 geometric technical SVG icons */
  iconsCount: DIAL_ICON_NAMES.length,
  /** Full interactive multi-instrument studios */
  studiosCount: 3,
  /** Full-app instrument templates */
  templatesCount: 3,
  /** Modular AI skills */
  skillsCount: 8,
  /** 5 hardware eras × Light/Dark */
  erasCount: 5,
  modesCount: 10,
} as const;
