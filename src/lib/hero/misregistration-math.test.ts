import { describe, expect, it } from 'vitest';

import {
  clampUnit,
  fillReadout,
  formatMm,
  misregistrationMm,
  pointerOffset,
  readoutKey,
  screenTilt,
  tiltOffset,
  ZERO,
} from '@/lib/hero/misregistration-math';

const title = { left: 100, top: 100, width: 400, height: 200 };
const hero = { left: 0, top: 0, width: 1000, height: 800 };

describe('clampUnit', () => {
  it('limits values to -1…1 and maps non-finite to 0', () => {
    expect(clampUnit(0.4)).toBe(0.4);
    expect(clampUnit(3)).toBe(1);
    expect(clampUnit(-3)).toBe(-1);
    expect(clampUnit(Number.NaN)).toBe(0);
    expect(clampUnit(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('pointerOffset', () => {
  it('is zero at the centre of the anchor', () => {
    expect(pointerOffset({ x: 300, y: 200 }, title, hero)).toEqual({ x: 0, y: 0 });
  });

  it('scales by half of the span size', () => {
    expect(pointerOffset({ x: 550, y: 0 }, title, hero)).toEqual({ x: 0.5, y: -0.5 });
  });

  it('clamps far positions', () => {
    expect(pointerOffset({ x: 5000, y: -5000 }, title, title)).toEqual({ x: 1, y: -1 });
  });

  it('returns zero for an empty span', () => {
    expect(pointerOffset({ x: 5, y: 5 }, title, { ...hero, width: 0 })).toBe(ZERO);
  });
});

describe('tiltOffset', () => {
  it('is relative to the base posture', () => {
    expect(tiltOffset({ gamma: 10, beta: 45 }, { gamma: 10, beta: 45 })).toEqual({ x: 0, y: 0 });
    expect(tiltOffset({ gamma: 22.5, beta: 20 }, { gamma: 10, beta: 45 })).toEqual({ x: 0.5, y: -1 });
  });

  it('clamps at 25 degrees', () => {
    expect(tiltOffset({ gamma: 90, beta: -90 }, { gamma: 0, beta: 0 })).toEqual({ x: 1, y: -1 });
  });
});

describe('misregistrationMm', () => {
  it('is 0 when plates are registered, whatever the offset', () => {
    expect(misregistrationMm(false, { x: 1, y: 1 })).toBe(0);
  });

  it('is 0.35 mm at rest and grows with the offset', () => {
    expect(misregistrationMm(true, ZERO)).toBeCloseTo(0.35);
    expect(misregistrationMm(true, { x: 0.6, y: 0.8 })).toBeCloseTo(0.7);
  });
});

describe('readoutKey', () => {
  it('picks the sentence for the current state', () => {
    expect(readoutKey(false, { x: 1, y: 0 }, 'cursor')).toBe('registered');
    expect(readoutKey(true, ZERO, 'cursor')).toBe('misregistered');
    expect(readoutKey(true, { x: 0.03, y: 0.03 }, 'tilt')).toBe('misregistered');
    expect(readoutKey(true, { x: 0.2, y: 0 }, 'cursor')).toBe('cursor');
    expect(readoutKey(true, { x: 0, y: -0.2 }, 'finger')).toBe('finger');
    expect(readoutKey(true, { x: 0.2, y: 0.2 }, 'tilt')).toBe('tilt');
  });
});

describe('formatMm', () => {
  it('uses the decimal separator of the language and two decimals', () => {
    expect(formatMm(0, 'pl')).toBe('0,00');
    expect(formatMm(0.35, 'de')).toBe('0,35');
    expect(formatMm(0.7, 'en')).toBe('0.70');
    expect(formatMm(0.456, 'pl')).toBe('0,46');
  });
});

describe('fillReadout', () => {
  it('replaces the placeholder', () => {
    expect(fillReadout('Pasowanie: ±{mm} mm.', '0,35')).toBe('Pasowanie: ±0,35 mm.');
    expect(fillReadout('no placeholder', '0,35')).toBe('no placeholder');
  });
});

describe('screenTilt', () => {
  const tilt = { gamma: 10, beta: 30 };

  it('keeps portrait readings and maps the other orientations onto screen axes', () => {
    expect(screenTilt(tilt, 0)).toEqual(tilt);
    expect(screenTilt(tilt, 90)).toEqual({ gamma: 30, beta: -10 });
    expect(screenTilt(tilt, 180)).toEqual({ gamma: -10, beta: -30 });
    expect(screenTilt(tilt, 270)).toEqual({ gamma: -30, beta: 10 });
  });

  it('normalises negative and full-turn angles', () => {
    expect(screenTilt(tilt, -90)).toEqual(screenTilt(tilt, 270));
    expect(screenTilt(tilt, 360)).toEqual(tilt);
  });
});
