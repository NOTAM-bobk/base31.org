import { describe, expect, it } from "vitest";
import {
  clamp,
  hash,
  layoutWord,
  lookAt,
  seatPoint,
  stepFloater,
  timeline,
} from "@/lib/doodle-crew";

describe("doodle crew helpers", () => {
  it("hashes to a stable value in [0, 1)", () => {
    for (const n of [0, 1, 2.5, -3, 100]) {
      const v = hash(n);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      expect(hash(n)).toBe(v);
    }
  });

  it("clamps values", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp(2, 0, 3)).toBe(2);
  });

  it("lays out letters with tracking and treats bad advances as zero", () => {
    const layout = layoutWord([100, 50, 80], 0.1, 10);
    expect(layout.x).toEqual([0, 101, 152]);
    expect(layout.w).toEqual([100, 50, 80]);
    expect(layout.width).toBe(232);

    const bad = layoutWord([Number.NaN, -5, 40], 0, 10);
    expect(bad.w).toEqual([0, 0, 40]);
    expect(bad.width).toBe(40);
  });

  it("seats crew on the ground, on top and behind a letter", () => {
    expect(seatPoint("front", 100, 80, 140, 0, 1)).toEqual({ x: 140, y: 0 });
    expect(seatPoint("top", 100, 80, 140, -0.25, 1)).toEqual({ x: 120, y: -140 });
    expect(seatPoint("behind", 100, 80, 140, 0, 2)).toEqual({ x: 140, y: -80 });
  });

  it("points pupils at the target without overshooting", () => {
    expect(lookAt(0, 0, 0, 0, 4, 200)).toEqual({ x: 0, y: 0 });
    const far = lookAt(0, 0, 500, 0, 4, 220);
    expect(far.x).toBeCloseTo(4);
    expect(far.y).toBeCloseTo(0);
    const near = lookAt(0, 0, 10, 0, 4, 220);
    expect(near.x).toBeGreaterThan(0);
    expect(near.x).toBeLessThan(4);
  });

  it("drifts a floater, pushes it from the pointer and wraps it", () => {
    const f = { x: 500, y: 100, vx: 0, vy: 0, rot: 0, vr: 0, fall: 20, phase: 0, pop: 0 };
    const rand = () => 0.5;
    for (let i = 0; i < 30; i++) stepFloater(f, 0.016, i * 0.016, 600, 300, NaN, NaN, 110, rand);
    expect(f.y).toBeGreaterThan(100);

    const pushed = { x: 500, y: 100, vx: 0, vy: 0, rot: 0, vr: 0, fall: 20, phase: 0, pop: 0 };
    stepFloater(pushed, 0.016, 0, 600, 300, 500, 120, 110, rand);
    expect(pushed.vy).toBeLessThan(0);

    const wrapped = { x: 500, y: 400, vx: 0, vy: 100, rot: 0, vr: 0, fall: 20, phase: 0, pop: 0 };
    stepFloater(wrapped, 0.05, 0, 600, 300, NaN, NaN, 110, () => 0.25);
    expect(wrapped.y).toBe(-40);
    expect(wrapped.x).toBe(150);
  });

  it("pops a floater and brings it back from the top", () => {
    const f = { x: 10, y: 10, vx: 0, vy: 0, rot: 0, vr: 0, fall: 20, phase: 0, pop: 0.01 };
    stepFloater(f, 0.05, 0, 600, 300, NaN, NaN, 110, () => 0.5);
    expect(f.pop).toBe(0);
    expect(f.x).toBe(300);
    expect(f.y).toBe(-40);
  });

  it("orders the storyboard steps", () => {
    const tl = timeline(6, 6, 5, 2);
    expect(tl.ground).toBeLessThan(tl.letter(0));
    expect(tl.letter(0)).toBeLessThan(tl.letter(5));
    expect(tl.crewStart).toBeGreaterThan(tl.letter(5));
    expect(tl.member(0)).toBe(tl.crewStart);
    expect(tl.member(5)).toBeGreaterThan(tl.member(0));
    expect(tl.doodles).toBeGreaterThan(tl.member(0));
    expect(tl.word(0)).toBeGreaterThan(tl.crewStart);
    expect(tl.action(1)).toBeGreaterThan(tl.word(4));
    expect(tl.total).toBeGreaterThan(tl.action(1));
  });
});
