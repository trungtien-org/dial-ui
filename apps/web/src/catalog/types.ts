import type * as React from "react";
import type { Lang } from "../i18n";

export type CatalogCategory =
  | "base-form"
  | "overlay-nav"
  | "hardware"
  | "data-ops"
  | "ai-dev"
  | "workspace-saas";

export interface ShowcaseEntry {
  slug: string;
  title: string;
  type: "ui" | "block";
  category: CatalogCategory;
  wide?: boolean;
  descEn: string;
  descVi: string;
  jsx: string;
  render: (lang: Lang) => React.ReactNode;
}
