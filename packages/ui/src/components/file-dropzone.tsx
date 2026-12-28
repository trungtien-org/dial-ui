/**
 * @registry
 * name="file-dropzone"
 * type="ui"
 * title="FileDropzone"
 * description="Precision hardware cartridge/tape slot drag-and-drop file loader with format checks, progress bar, and removable queue."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { FileCodeIcon, TrashIcon, UploadIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface DroppedFileItem {
  id: string;
  name: string;
  sizeBytes: number;
  progress: number;
}

export interface FileDropzoneProps extends React.HTMLAttributes<HTMLDivElement> {
  accept?: string;
  maxSizeMb?: number;
  initialFiles?: DroppedFileItem[];
  onFilesChange?: (files: DroppedFileItem[]) => void;
  label?: string;
  hint?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileDropzone({
  accept = ".json,.wav,.syx,.csv,.png",
  maxSizeMb = 25,
  initialFiles = [],
  onFilesChange,
  label = "INSERT CARTRIDGE OR DROP FILES",
  hint = "Supports JSON, WAV, SYX, CSV · Max 25 MB",
  className,
  ...props
}: FileDropzoneProps) {
  const { playSound } = useDial();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [files, setFiles] = React.useState<DroppedFileItem[]>(initialFiles);
  const [error, setError] = React.useState<string | null>(null);

  const ingest = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setError(null);
    const added: DroppedFileItem[] = [];
    for (const file of Array.from(incoming)) {
      if (file.size > maxSizeMb * 1024 * 1024) {
        setError(`${file.name} exceeds ${maxSizeMb} MB limit.`);
        continue;
      }
      added.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        progress: 100,
      });
    }
    if (added.length > 0) {
      playSound("patch-in");
      const next = [...files, ...added];
      setFiles(next);
      onFilesChange?.(next);
    }
  };

  const removeFile = (id: string) => {
    playSound("patch-out");
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    onFilesChange?.(next);
  };

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          ingest(e.dataTransfer.files);
        }}
        className={cn(
          "dial-recessed dial-focus-ring flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed px-5 py-6 text-center transition",
          dragging
            ? "border-[var(--dial-accent)] bg-[var(--dial-surface-elevated)]"
            : "border-[var(--dial-border-strong)] hover:border-[var(--dial-accent)]",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          onChange={(e) => ingest(e.target.files)}
          className="hidden"
        />
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--dial-border-strong)] bg-[var(--dial-surface)] text-[var(--dial-accent)] shadow-[var(--dial-shadow)]">
          <UploadIcon size={18} />
        </span>
        <div className="font-[family-name:var(--dial-font-mono)] text-xs font-bold tracking-[0.06em] text-[var(--dial-fg)] uppercase">
          {label}
        </div>
        <div className="text-[11px] text-[var(--dial-muted)]">{hint}</div>
      </div>

      {error && (
        <div className="font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-danger)]">
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {files.map((item) => (
            <div
              key={item.id}
              className="dial-panel flex items-center justify-between gap-3 px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileCodeIcon size={15} className="text-[var(--dial-accent)]" />
                <div className="min-w-0">
                  <div className="truncate font-semibold text-[var(--dial-fg)]">{item.name}</div>
                  <div className="dial-tabular font-[family-name:var(--dial-font-mono)] text-[10px] text-[var(--dial-muted)]">
                    {formatBytes(item.sizeBytes)} · {item.progress}% LOADED
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                onClick={() => removeFile(item.id)}
                className="dial-focus-ring inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--dial-radius-sm)] text-[var(--dial-muted)] hover:bg-[var(--dial-recessed)] hover:text-[var(--dial-danger)]"
              >
                <TrashIcon size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
