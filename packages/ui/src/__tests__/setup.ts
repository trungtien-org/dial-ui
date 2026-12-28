import "@testing-library/jest-dom/vitest";

// JSDOM canvas stub for OscilloscopeCanvas unit tests
if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = (() => ({
    save: () => {},
    restore: () => {},
    scale: () => {},
    fillRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => {},
    createRadialGradient: () => ({
      addColorStop: () => {},
    }),
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
}
