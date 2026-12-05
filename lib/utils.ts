/**
 * Small shared utilities.
 */

/** Join class names, dropping falsy values. A tiny cn() helper. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Byte/char-safe truncation with an ellipsis. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, Math.max(0, max - 1)) + "…";
}

/** Stable, dependency-free pseudo id for client-side keys. */
export function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Human-readable byte size. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Rough word count for Markdown content. */
export function countWords(text: string): number {
  return (text.trim().match(/\S+/g) || []).length;
}

/** Number of lines in a string. */
export function countLines(text: string): number {
  if (!text) return 0;
  return text.split("\n").length;
}
