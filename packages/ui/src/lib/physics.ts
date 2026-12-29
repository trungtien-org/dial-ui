/**
 * Tactile Hardware Physics Utilities
 * - Value/angle mapping & detent snapping for RotaryKnob and DetentFader
 * - Hyperbolic cosine / catenary approximation for Eurorack patch cables
 * - Spring-damper integration for analog VU meter needles
 */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeValue(value: number, min: number, max: number): number {
  if (max === min) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

export function denormalizeValue(norm: number, min: number, max: number): number {
  return min + clamp(norm, 0, 1) * (max - min);
}

export function snapToStep(value: number, min: number, max: number, step: number): number {
  if (step <= 0) return clamp(value, min, max);
  const snapped = Math.round((value - min) / step) * step + min;
  const decimals = (step.toString().split(".")[1] || "").length;
  return Number(clamp(snapped, min, max).toFixed(decimals));
}

export function snapToDetents(
  value: number,
  min: number,
  max: number,
  detents?: number,
): number {
  if (!detents || detents < 2) return clamp(value, min, max);
  const step = (max - min) / (detents - 1);
  return snapToStep(value, min, max, step);
}

/**
 * Maps a normalized value [0..1] to knob rotation angle in degrees.
 * Standard hardware sweep is -135° (7:30) to +135° (4:30) = 270° total arc.
 */
export function valueToAngle(
  norm: number,
  startAngle = -135,
  endAngle = 135,
): number {
  return startAngle + clamp(norm, 0, 1) * (endAngle - startAngle);
}

/**
 * Generates an SVG path for a realistic hanging patch cable using a catenary-inspired
 * cubic Bezier approximation with gravity sag proportional to cable slack.
 */
export function buildCatenaryPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  slack = 0.34,
  swayOffset = 0,
  maxY?: number,
): { d: string; midX: number; midY: number; cx1: number; cy1: number; cx2: number; cy2: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const sag = Math.max(22, dist * slack + Math.min(40, Math.abs(dx) * 0.12));

  const cx1 = x1 + dx * 0.28 + swayOffset * 0.6;
  const rawCy = Math.max(y1, y2) + sag * 0.82;
  const cy1 = maxY !== undefined ? Math.min(maxY, rawCy) : rawCy;
  const cx2 = x1 + dx * 0.72 + swayOffset * 0.6;
  const cy2 = cy1;

  // Approximate midpoint on cubic bezier at t = 0.5
  const midX = 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2;
  const midY = 0.125 * y1 + 0.375 * cy1 + 0.375 * cy2 + 0.125 * y2;

  return {
    d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    midX,
    midY,
    cx1,
    cy1,
    cx2,
    cy2,
  };
}

/**
 * Single step of critically/under-damped spring physics for analog VU needles.
 */
export function stepSpringNeedle(
  current: number,
  velocity: number,
  target: number,
  dt: number,
  stiffness = 180,
  damping = 18,
): { position: number; velocity: number } {
  const force = (target - current) * stiffness;
  const dampingForce = velocity * damping;
  const acceleration = force - dampingForce;
  const nextVelocity = velocity + acceleration * dt;
  const nextPosition = current + nextVelocity * dt;
  return {
    position: clamp(nextPosition, -0.04, 1.08),
    velocity: nextVelocity,
  };
}
