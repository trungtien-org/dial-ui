import { BASE_FORM_DEMOS } from "./base-form-demos";
import { APP_BLOCKS_DEMOS } from "./blocks-demos";
import { HARDWARE_DEMOS } from "./hardware-demos";
import { MICRO_COMPONENTS_DEMOS } from "./micro-components-demos";
import { OVERLAY_NAV_DEMOS } from "./overlay-nav-demos";
import type { ShowcaseEntry } from "./types";

export type { CatalogCategory, ShowcaseEntry } from "./types";

export const ALL_SHOWCASE_ITEMS: ShowcaseEntry[] = [
  ...HARDWARE_DEMOS,
  ...MICRO_COMPONENTS_DEMOS,
  ...BASE_FORM_DEMOS,
  ...OVERLAY_NAV_DEMOS,
  ...APP_BLOCKS_DEMOS,
];

export const SHOWCASE_SLUGS = ALL_SHOWCASE_ITEMS.map((item) => item.slug);
