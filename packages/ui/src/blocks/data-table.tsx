/**
 * @registry
 * name="data-table"
 * type="block"
 * title="DataTable"
 * description="Precision hardware telemetry DataTable with sortable columns, live search, row selection checkboxes, pagination, and tabular readouts."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { ArrowUpDownIcon, SearchIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";
import { Badge } from "../components/badge";
import { Pagination } from "../components/pagination";

export interface DataTableRow {
  id: string;
  callsign: string;
  module: string;
  status: "nominal" | "caution" | "fault";
  latencyMs: number;
  loadPct: number;
}

export interface DataTableProps extends React.HTMLAttributes<HTMLDivElement> {
  rows?: DataTableRow[];
  pageSize?: number;
  title?: string;
}

const DEFAULT_ROWS: DataTableRow[] = [
  { id: "r1", callsign: "NODE-01A", module: "VCO-Ladder-Core", status: "nominal", latencyMs: 12, loadPct: 38 },
  { id: "r2", callsign: "NODE-02B", module: "DSP-Compressor", status: "nominal", latencyMs: 18, loadPct: 62 },
  { id: "r3", callsign: "NODE-03C", module: "Telemetry-Bridge", status: "caution", latencyMs: 47, loadPct: 84 },
  { id: "r4", callsign: "NODE-04D", module: "Inference-Router", status: "nominal", latencyMs: 24, loadPct: 51 },
  { id: "r5", callsign: "NODE-05E", module: "Sync-PLL-Clock", status: "fault", latencyMs: 132, loadPct: 96 },
  { id: "r6", callsign: "NODE-06F", module: "Field-Recorder", status: "nominal", latencyMs: 9, loadPct: 29 },
  { id: "r7", callsign: "NODE-07G", module: "Avionics-MFD-Bus", status: "caution", latencyMs: 55, loadPct: 77 },
  { id: "r8", callsign: "NODE-08H", module: "CRT-Beam-Driver", status: "nominal", latencyMs: 14, loadPct: 44 },
];

type SortKey = "callsign" | "latencyMs" | "loadPct";

export function DataTable({
  rows = DEFAULT_ROWS,
  pageSize = 5,
  title = "TELEMETRY BUS MATRIX",
  className,
  ...props
}: DataTableProps) {
  const { playSound } = useDial();
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | DataTableRow["status"]>("all");
  const [sortKey, setSortKey] = React.useState<SortKey>("callsign");
  const [sortAsc, setSortAsc] = React.useState(true);
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set(["r1"]));
  const [page, setPage] = React.useState(1);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => (statusFilter === "all" ? true : r.status === statusFilter))
      .filter((r) =>
        q ? `${r.callsign} ${r.module} ${r.status}`.toLowerCase().includes(q) : true,
      )
      .sort((a, b) => {
        const cmp =
          typeof a[sortKey] === "number"
            ? (a[sortKey] as number) - (b[sortKey] as number)
            : String(a[sortKey]).localeCompare(String(b[sortKey]));
        return sortAsc ? cmp : -cmp;
      });
  }, [rows, query, statusFilter, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: SortKey) => {
    playSound("detent", 0.55);
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const toggleRow = (id: string) => {
    playSound("click");
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className={cn("dial-panel flex flex-col gap-3 p-4", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <span className="dial-etched">{title}</span>
          <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[11px] text-[var(--dial-muted)]">
            {selected.size} SELECTED · {filtered.length} MATCHING
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="dial-recessed flex h-8 items-center gap-2 px-2.5">
            <SearchIcon size={13} className="text-[var(--dial-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter nodes..."
              className="w-36 bg-transparent text-xs text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]"
            />
          </div>

          <div className="dial-recessed inline-flex p-0.5">
            {(["all", "nominal", "caution", "fault"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  playSound("click");
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={cn(
                  "cursor-pointer rounded-[var(--dial-radius-sm)] px-2 py-1 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold uppercase transition",
                  statusFilter === st
                    ? "bg-[var(--dial-accent)] text-[var(--dial-accent-fg)]"
                    : "text-[var(--dial-muted)] hover:text-[var(--dial-fg)]",
                )}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[var(--dial-radius-sm)] border border-[var(--dial-border)]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--dial-border)] bg-[var(--dial-recessed)]">
              <th className="w-9 px-3 py-2">
                <input
                  type="checkbox"
                  aria-label="Select all visible rows"
                  checked={slice.length > 0 && slice.every((r) => selected.has(r.id))}
                  onChange={(e) => {
                    playSound("click");
                    setSelected((prev) => {
                      const next = new Set(prev);
                      for (const r of slice) {
                        if (e.target.checked) next.add(r.id);
                        else next.delete(r.id);
                      }
                      return next;
                    });
                  }}
                />
              </th>
              <th className="px-3 py-2">
                <button
                  type="button"
                  onClick={() => toggleSort("callsign")}
                  className="dial-etched inline-flex cursor-pointer items-center gap-1 hover:text-[var(--dial-fg)]"
                >
                  CALLSIGN <ArrowUpDownIcon size={11} />
                </button>
              </th>
              <th className="dial-etched px-3 py-2">MODULE</th>
              <th className="dial-etched px-3 py-2">STATE</th>
              <th className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort("latencyMs")}
                  className="dial-etched inline-flex cursor-pointer items-center gap-1 hover:text-[var(--dial-fg)]"
                >
                  LATENCY <ArrowUpDownIcon size={11} />
                </button>
              </th>
              <th className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort("loadPct")}
                  className="dial-etched inline-flex cursor-pointer items-center gap-1 hover:text-[var(--dial-fg)]"
                >
                  LOAD <ArrowUpDownIcon size={11} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {slice.map((row) => (
              <tr
                key={row.id}
                className={cn(
                  "border-b border-[var(--dial-border)] last:border-b-0 transition-colors",
                  selected.has(row.id)
                    ? "bg-[var(--dial-surface-elevated)]"
                    : "hover:bg-[var(--dial-recessed)]/50",
                )}
              >
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label={`Select ${row.callsign}`}
                    checked={selected.has(row.id)}
                    onChange={() => toggleRow(row.id)}
                  />
                </td>
                <td className="px-3 py-2 font-[family-name:var(--dial-font-mono)] font-semibold text-[var(--dial-fg)]">
                  {row.callsign}
                </td>
                <td className="px-3 py-2 text-[var(--dial-muted)]">{row.module}</td>
                <td className="px-3 py-2">
                  <Badge
                    variant={
                      row.status === "nominal"
                        ? "success"
                        : row.status === "caution"
                          ? "warning"
                          : "danger"
                    }
                    dot
                  >
                    {row.status}
                  </Badge>
                </td>
                <td className="dial-tabular px-3 py-2 text-right font-[family-name:var(--dial-font-mono)] text-[var(--dial-fg)]">
                  {row.latencyMs} ms
                </td>
                <td className="dial-tabular px-3 py-2 text-right font-[family-name:var(--dial-font-mono)]">
                  <div className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-14 overflow-hidden rounded-full bg-[var(--dial-track-bg)]">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${row.loadPct}%`,
                          backgroundColor:
                            row.loadPct > 85
                              ? "var(--dial-danger)"
                              : row.loadPct > 65
                                ? "var(--dial-warning)"
                                : "var(--dial-accent)",
                        }}
                      />
                    </span>
                    <span className="w-8 text-[var(--dial-fg)]">{row.loadPct}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="dial-etched">
          PAGE {safePage} / {totalPages}
        </span>
        <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
}
