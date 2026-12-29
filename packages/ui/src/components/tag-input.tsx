/**
 * @registry
 * name="tag-input"
 * type="ui"
 * title="TagInput"
 * description="Recessed hardware chip bank allowing Enter/comma tag creation, Backspace deletion, and max tag count enforcement."
 * dependencies="clsx,tailwind-merge"
 */

import * as React from "react";
import { CloseIcon } from "../icons/DialIcon";
import { cn } from "../lib/cn";
import { useDial } from "../provider/DialProvider";

export interface TagInputProps {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  className?: string;
}

export function TagInput({
  value: controlled,
  defaultValue = ["CV-GATE", "48KHZ", "STEREO"],
  onChange,
  placeholder = "Add tag & press Enter...",
  maxTags = 12,
  className,
}: TagInputProps) {
  const { playSound } = useDial();
  const [internal, setInternal] = React.useState<string[]>(defaultValue);
  const [draft, setDraft] = React.useState("");
  const tags = controlled !== undefined ? controlled : internal;

  const commit = (next: string[]) => {
    if (controlled === undefined) setInternal(next);
    onChange?.(next);
  };

  const addTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean || tags.includes(clean) || tags.length >= maxTags) return;
    playSound("detent", 0.72);
    commit([...tags, clean]);
    setDraft("");
  };

  const removeTag = (tag: string) => {
    playSound("click");
    commit(tags.filter((t) => t !== tag));
  };

  return (
    <div
      className={cn(
        "dial-recessed flex min-h-10 flex-wrap items-center gap-1.5 px-2.5 py-1.5 focus-within:border-[var(--dial-accent)]",
        className,
      )}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-[var(--dial-radius-sm)] border border-[var(--dial-border-strong)] bg-[var(--dial-surface-elevated)] px-2 py-0.5 font-[family-name:var(--dial-font-mono)] text-[11px] font-semibold text-[var(--dial-fg)] shadow-xs"
        >
          <span>{tag}</span>
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => removeTag(tag)}
            className="cursor-pointer rounded text-[var(--dial-muted)] hover:text-[var(--dial-danger)]"
          >
            <CloseIcon size={11} />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag(draft);
          } else if (e.key === "Backspace" && !draft && tags.length > 0) {
            removeTag(tags[tags.length - 1]);
          }
        }}
        placeholder={tags.length >= maxTags ? "MAX TAGS REACHED" : placeholder}
        disabled={tags.length >= maxTags}
        className="min-w-[120px] flex-1 bg-transparent text-xs text-[var(--dial-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dial-accent)] placeholder:text-[var(--dial-muted)]"
      />
    </div>
  );
}
