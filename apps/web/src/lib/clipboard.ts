/**
 * Honest clipboard write helper.
 * Resolves to true ONLY when navigator.clipboard.writeText succeeds;
 * resolves to false when clipboard API is missing or rejects.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
