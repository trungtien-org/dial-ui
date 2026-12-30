import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  CodeBlock,
  CopyField,
  DialProvider,
  ExportPanel,
  JsonInspector,
  PromptLibrary,
  SecretField,
} from "../index";

function setMockClipboard(impl: { writeText: (text: string) => Promise<void> } | undefined) {
  Object.defineProperty(navigator, "clipboard", {
    value: impl,
    configurable: true,
  });
}

describe("Clipboard honesty across resolve, reject, unavailable, and stale timers", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    setMockClipboard(undefined);
  });

  it("CopyField: resolves with exact sample value, refuses false success on reject/unavailable, supports retry, and prevents stale timer clobber", async () => {
    vi.useFakeTimers();
    let shouldFail = false;
    const written: string[] = [];
    setMockClipboard({
      writeText: vi.fn(async (text: string) => {
        if (shouldFail) throw new Error("Permission denied");
        written.push(text);
      }),
    });

    const onCopy = vi.fn();
    render(
      <DialProvider defaultSound={false}>
        <CopyField label="SAMPLE" value="DEMO-SAMPLE-9901" onCopy={onCopy} />
      </DialProvider>,
    );

    // 1. Resolve -> writes exact value, fires onCopy, shows COPIED
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /COPY SAMPLE/i }));
    });
    expect(written).toEqual(["DEMO-SAMPLE-9901"]);
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "COPIED" })).toBeInTheDocument();

    // 2. 500ms later (before 1600ms timer expires), second click REJECTS -> error must NOT be clobbered by old timer!
    act(() => {
      vi.advanceTimersByTime(500);
    });
    shouldFail = true;
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "COPIED" }));
    });
    expect(onCopy).toHaveBeenCalledTimes(1); // MUST NOT call onCopy on failure
    expect(screen.getByRole("alert")).toHaveTextContent(/Clipboard unavailable/i);
    expect(screen.getByRole("button", { name: /Retry COPY SAMPLE/i })).toBeInTheDocument();

    // Advance past original 1600ms timeout -> error alert MUST persist (stale timer cancelled!)
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/Clipboard unavailable/i);

    // 3. Unavailable clipboard -> stays in error state, zero false onCopy
    setMockClipboard(undefined);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Retry COPY SAMPLE/i }));
    });
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // 4. Retry succeeds once clipboard is restored
    shouldFail = false;
    setMockClipboard({
      writeText: vi.fn(async (text: string) => {
        written.push(text);
      }),
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Retry COPY SAMPLE/i }));
    });
    expect(onCopy).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "COPIED" })).toBeInTheDocument();
  });

  it("SecretField: handles resolve, reject, unavailable, stale timer, and never leaks secret value into aria-live", async () => {
    vi.useFakeTimers();
    const sampleSecret = "demo_fake_key_0000_sample";
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Denied"));
    setMockClipboard({ writeText });

    render(
      <DialProvider defaultSound={false}>
        <SecretField value={sampleSecret} />
      </DialProvider>,
    );

    // Resolve
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy secret" }));
    });
    expect(writeText).toHaveBeenCalledWith(sampleSecret);
    expect(screen.getByRole("button", { name: "Secret copied" })).toBeInTheDocument();
    // Secret value must NEVER appear in aria-live or masked view
    expect(screen.queryByText(sampleSecret)).not.toBeInTheDocument();

    // Reject before first timer expires -> shows alert & persists past 1500ms
    act(() => {
      vi.advanceTimersByTime(400);
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Secret copied" }));
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/Clipboard unavailable/i);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/Clipboard unavailable/i);

    // Unavailable clipboard
    setMockClipboard(undefined);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Retry copy secret" }));
    });
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("CodeBlock, JsonInspector, PromptLibrary, and ExportPanel refuse false success on clipboard reject/unavailable", async () => {
    const onLoadPrompt = vi.fn();
    const rejectWrite = vi.fn().mockRejectedValue(new Error("Blocked"));
    setMockClipboard({ writeText: rejectWrite });

    render(
      <DialProvider defaultSound={false}>
        <CodeBlock filename="demo.ts" code="const x = 1;" />
        <JsonInspector data={{ bus: "ok" }} />
        <PromptLibrary onLoadPrompt={onLoadPrompt} />
        <ExportPanel />
      </DialProvider>,
    );

    // CodeBlock reject
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: /^COPY$/i })[0]);
    });
    expect(screen.getByRole("button", { name: "COPY FAILED" })).toBeInTheDocument();

    // PromptLibrary reject -> MUST NOT call onLoadPrompt as copied
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: /^COPY$/i })[0]);
    });
    expect(onLoadPrompt).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "RETRY" })).toBeInTheDocument();

    // JsonInspector path copy reject -> shows alert without fake checkmark
    await act(async () => {
      fireEvent.click(screen.getByTitle("Copy path $.bus"));
    });
    expect(screen.getAllByRole("alert").some((el) => /Clipboard unavailable/i.test(el.textContent || ""))).toBe(true);

    // ExportPanel reject -> shows COPY FAILED
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: /^COPY$/i }).pop()!);
    });
    expect(screen.getAllByRole("button", { name: "COPY FAILED" }).length).toBeGreaterThanOrEqual(2);

    // Now resolve on PromptLibrary retry -> calls onLoadPrompt & writes exact prompt
    const written: string[] = [];
    setMockClipboard({
      writeText: vi.fn(async (t: string) => {
        written.push(t);
      }),
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    });
    expect(onLoadPrompt).toHaveBeenCalledTimes(1);
    expect(written[0]).toContain("WCAG AA");
  });
});
