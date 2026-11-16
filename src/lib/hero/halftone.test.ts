import { describe, expect, it } from 'vitest';

import {
  CELL,
  clampToStage,
  coverRect,
  dotRadius,
  inkOffset,
  SCREENS,
  screenLattice,
  separate,
} from '@/lib/hero/halftone';

function pairs(lattice: Float32Array): { x: number; y: number }[] {
  const points = [];
  for (let i = 0; i < lattice.length; i += 2) points.push({ x: lattice[i] ?? 0, y: lattice[i + 1] ?? 0 });
  return points;
}

function nearestTo(points: { x: number; y: number }[], centre: number): { x: number; y: number }[] {
  return points
    .map(({ x, y }) => ({ x: x - centre, y: y - centre }))
    .filter(({ x, y }) => Math.abs(Math.hypot(x, y) - CELL) < 0.01);
}

describe('SCREENS', () => {
  it('uses the screen angles shown in the caption: C15 M75 Y0 K45', () => {
    const byChannel = [...SCREENS].sort((a, b) => a.channel - b.channel).map((screen) => screen.angle);
    expect(byChannel).toEqual([15, 75, 0, 45]);
  });

  it('prints black last', () => {
    expect(SCREENS.at(-1)?.channel).toBe(3);
  });
});

describe('separate', () => {
  it('splits pure colours into single inks', () => {
    const rgba = new Uint8ClampedArray([0, 255, 255, 255, 255, 0, 255, 255, 255, 255, 0, 255]);
    expect([...separate(rgba)]).toEqual([255, 0, 0, 0, 0, 255, 0, 0, 0, 0, 255, 0]);
  });

  it('keeps white empty and prints black with K only', () => {
    const rgba = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]);
    expect([...separate(rgba)]).toEqual([0, 0, 0, 0, 0, 0, 0, 255]);
  });

  it('moves the grey component to K', () => {
    // RGB(51, 102, 102): K = 60%, C = 50% reszty, M = Y = 0
    expect([...separate(new Uint8ClampedArray([51, 102, 102, 255]))]).toEqual([128, 0, 0, 153]);
  });
});

describe('dotRadius', () => {
  it('leaves highlights blank', () => {
    expect(dotRadius(0.03)).toBe(0);
  });

  it('grows the dot area linearly with coverage', () => {
    expect(dotRadius(1, 10)).toBeCloseTo(6);
    expect(dotRadius(0.25, 10)).toBeCloseTo(3);
    expect(dotRadius(1, 10) ** 2 / dotRadius(0.5, 10) ** 2).toBeCloseTo(2);
  });
});

describe('screenLattice', () => {
  it('puts a dot in the lens centre and stays within the lens plus one cell', () => {
    const points = pairs(screenLattice(15, 180));
    expect(points.some(({ x, y }) => x === 90 && y === 90)).toBe(true);
    expect(Math.max(...points.map(({ x, y }) => Math.hypot(x - 90, y - 90)))).toBeLessThanOrEqual(90 + CELL);
  });

  it.each([0, 15, 45, 75])('rotates the grid by %i°', (angle) => {
    const neighbours = nearestTo(pairs(screenLattice(angle, 180)), 90);
    expect(neighbours).toHaveLength(4);
    const degrees = neighbours.map(({ x, y }) => Math.round((Math.atan2(y, x) * 180) / Math.PI + 360) % 90);
    expect(new Set(degrees)).toEqual(new Set([angle % 90]));
  });

  it('covers the whole lens for every angle', () => {
    const expected = (Math.PI * 90 ** 2) / CELL ** 2;
    for (const { angle } of SCREENS) {
      expect(screenLattice(angle, 180).length / 2).toBeGreaterThan(expected);
    }
  });
});

describe('coverRect', () => {
  it('lets the taller source overflow evenly at top and bottom', () => {
    const rect = coverRect({ width: 800, height: 1200 }, { width: 400, height: 500 });
    expect(rect).toEqual({ x: 0, y: -50, width: 400, height: 600 });
  });

  it('lets the wider source overflow at the sides', () => {
    const rect = coverRect({ width: 1000, height: 500 }, { width: 400, height: 500 });
    expect(rect).toEqual({ x: -300, y: 0, width: 1000, height: 500 });
  });
});

describe('inkOffset', () => {
  const map = { data: new Uint8Array(0), width: 200, height: 250, scale: 0.5 };

  it('samples the lens centre at the pointer', () => {
    expect(inkOffset(map, { x: 100, y: 40 }, { x: 0, y: 0 })).toBe((20 * 200 + 50) * 4);
  });

  it('magnifies four times: 40 px in the lens is 10 px on the photo', () => {
    expect(inkOffset(map, { x: 100, y: 40 }, { x: 40, y: -40 })).toBe((15 * 200 + 55) * 4);
  });

  it('returns -1 outside the photo', () => {
    expect(inkOffset(map, { x: 2, y: 2 }, { x: -40, y: 0 })).toBe(-1);
    expect(inkOffset(map, { x: 399, y: 499 }, { x: 40, y: 40 })).toBe(-1);
  });
});

describe('clampToStage', () => {
  const rect = { x: 100, y: 50, width: 400, height: 500 };

  it('converts client coordinates to stage coordinates', () => {
    expect(clampToStage({ x: 300, y: 300 }, rect)).toEqual({ x: 200, y: 250 });
  });

  it('keeps the centre within 2–98% of the stage', () => {
    expect(clampToStage({ x: 0, y: 9999 }, rect)).toEqual({ x: 8, y: 490 });
  });
});
