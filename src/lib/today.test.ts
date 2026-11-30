import { describe, expect, it } from 'vitest';
import { firstAdvent, isChristmasSeason } from './today';

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

describe('julsäsongen', () => {
  it('räknar ut första advent', () => {
    expect(firstAdvent(2026).getDate()).toBe(29); // söndag 29 november 2026
    expect(firstAdvent(2025).getDate()).toBe(30);
    expect(firstAdvent(2022).getMonth()).toBe(10); // 27 november
    expect(firstAdvent(2022).getDate()).toBe(27);
    expect(firstAdvent(2023).getMonth()).toBe(11); // 3 december
    expect(firstAdvent(2023).getDate()).toBe(3);
  });

  it('börjar första advent och slutar trettondedag jul', () => {
    expect(isChristmasSeason(d(2026, 11, 28))).toBe(false);
    expect(isChristmasSeason(d(2026, 11, 29))).toBe(true);
    expect(isChristmasSeason(d(2026, 11, 30))).toBe(true);
    expect(isChristmasSeason(d(2026, 12, 24))).toBe(true);
    expect(isChristmasSeason(d(2027, 1, 6))).toBe(true);
    expect(isChristmasSeason(d(2027, 1, 7))).toBe(false);
    expect(isChristmasSeason(d(2026, 7, 1))).toBe(false);
  });
});
