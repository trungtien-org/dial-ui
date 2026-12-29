#!/usr/bin/env node
const nameIdx = process.argv.indexOf("--name");
const typeIdx = process.argv.indexOf("--type");
const name = nameIdx !== -1 && process.argv[nameIdx + 1] ? process.argv[nameIdx + 1] : "sample-gauge";
const type = typeIdx !== -1 && process.argv[typeIdx + 1] ? process.argv[typeIdx + 1] : "block";
const componentName = name
  .split("-")
  .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
  .join("");

console.log(`/**
 * @registry
 * name="${name}"
 * type="${type}"
 * title="${componentName}"
 * description="Custom dial-ui ${type} component."
 */

import * as React from "react";
import { cn } from "../lib/cn";

export function ${componentName}({ className }: { className?: string }) {
  return <div className={cn("dial-panel p-4", className)}>${componentName}</div>;
}
`);
