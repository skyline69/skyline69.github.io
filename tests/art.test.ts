import { describe, expect, test } from 'bun:test';
import { PROJECT_BRANCH, branchAt, paintAt, trunkHalf } from '../src/lib/art/geometry';
import { createLayer, dab, finish, fmt, mark, strokePath, type Stroke } from '../src/lib/art/pen';
import { createRand, type Rand } from '../src/lib/art/rng';
import { getScene, type SceneArt } from '../src/lib/art/scene';

describe('createRand', () => {
  test('gives the same numbers for the same seed', () => {
    const a: Rand = createRand(7);
    const b: Rand = createRand(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  test('stays in [0, 1) and differs between seeds', () => {
    const rand: Rand = createRand(3);
    for (let i: number = 0; i < 500; i += 1) {
      const value: number = rand();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
    expect(createRand(1)()).not.toBe(createRand(2)());
  });
});

describe('pen', () => {
  test('fmt keeps one decimal', () => {
    expect(fmt(1.26)).toBe(1.3);
    expect(fmt(-0.04)).toBe(-0);
  });

  test('strokePath draws the same line for the same seed and skips single points', () => {
    const strokes: Stroke[] = [
      {
        points: [
          [0, 0],
          [10, 5],
          [20, 0],
        ],
      },
      { points: [[5, 5]] },
    ];
    const path: string = strokePath(strokes, 4, { amp: 1 });
    expect(path).toBe(strokePath(strokes, 4, { amp: 1 }));
    expect(path).not.toBe(strokePath(strokes, 5, { amp: 1 }));
    expect(path.match(/M/gu)).toHaveLength(1);
  });

  test('dabs are grouped by colour and width, relative to the layer origin', () => {
    const layer = createLayer([100, 100]);
    dab(layer, [110, 100], mark('lf1', 0, 10, 7));
    dab(layer, [120, 100], mark('lf1', 0, 10, 7));
    dab(layer, [120, 100], mark('lf2', 0, 10, 7));
    const drawn = finish(layer, 1);
    expect(drawn.dabs).toHaveLength(2);
    expect(drawn.dabs[0]).toEqual({ d: 'M5 0l10 0M15 0l10 0', color: 'lf1', width: '7' });
  });
});

describe('geometry', () => {
  test('branchAt finds the project branch above an x position', () => {
    const middle = branchAt(560);
    expect(middle).not.toBeNull();
    expect(middle?.y).toBeGreaterThan(1100);
    expect(middle?.y).toBeLessThan(1300);
    expect(middle?.thickness).toBeLessThan(PROJECT_BRANCH.width[0]);
    expect(middle?.thickness).toBeGreaterThan(PROJECT_BRANCH.width[1]);
  });

  test('branchAt is null where the branch does not reach', () => {
    expect(branchAt(40)).toBeNull();
    expect(branchAt(1300)).toBeNull();
  });

  test('text clearings stay unpainted and the trunk flares at its foot', () => {
    expect(paintAt(300, 400)).toBe(0);
    expect(paintAt(1200, 400)).toBe(1);
    expect(trunkHalf(4600)).toBeGreaterThan(trunkHalf(3000));
  });
});

describe('getScene', () => {
  const scene: SceneArt = getScene();

  test('draws every layer and never produces an invalid number', () => {
    expect(scene.layers).toHaveLength(9);
    const data: string = JSON.stringify(scene);
    expect(data).not.toContain('NaN');
    expect(data).not.toContain('Infinity');
    expect(data).not.toContain('undefined');
  });

  test('is drawn once and has parts that move', () => {
    expect(getScene()).toBe(scene);
    expect(scene.clouds).toHaveLength(4);
    expect(scene.movers.length).toBeGreaterThan(20);
    for (const group of scene.movers) {
      for (const item of group.items) {
        expect(item.transform).toMatch(/^translate\(-?[\d.]+ -?[\d.]+\)$/u);
      }
    }
  });
});
