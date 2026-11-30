import { describe, expect, it } from 'vitest';
import { buildAdventDoors } from '../data/adventSeed';
import { BAND_CONTENT } from '../data/adventBands';
import { AGE_BANDS, ageBandForAge, ageBandForBirthYear, defaultAgeBand, doorForBand } from './ageBands';

describe('åldersindelningar', () => {
  it('delar in efter ålder', () => {
    expect(ageBandForAge(5)).toBe('a7');
    expect(ageBandForAge(7)).toBe('a7');
    expect(ageBandForAge(8)).toBe('a8_9');
    expect(ageBandForAge(9)).toBe('a8_9');
    expect(ageBandForAge(10)).toBe('a10_11');
    expect(ageBandForAge(11)).toBe('a10_11');
    expect(ageBandForAge(12)).toBe('a12_13');
    expect(ageBandForAge(13)).toBe('a12_13');
    expect(ageBandForAge(14)).toBe('a14_15');
    expect(ageBandForAge(15)).toBe('a14_15');
    expect(ageBandForAge(16)).toBe('a16');
    expect(ageBandForAge(40)).toBe('a16');
  });

  it('delar in efter födelseår (ålder som fylls under kalenderåret)', () => {
    expect(ageBandForBirthYear(2019, 2026)).toBe('a7');
    expect(ageBandForBirthYear(2018, 2026)).toBe('a8_9');
    expect(ageBandForBirthYear(2011, 2026)).toBe('a14_15');
  });

  it('föreslår indelning utifrån lagets födelseår', () => {
    expect(defaultAgeBand('coach', [2018], 2026)).toBe('a16');
    expect(defaultAgeBand('player', [], 2026)).toBe('a16');
    expect(defaultAgeBand('player', [2018], 2026)).toBe('a8_9');
    expect(defaultAgeBand('player', [2011, 2012, 2013], 2026)).toBeNull();
  });
});

describe('texter per indelning', () => {
  it('har dag 1–24 med ingress och tre icke-tomma nivåer i alla sex indelningar', () => {
    expect(Object.keys(BAND_CONTENT).sort()).toEqual(AGE_BANDS.map((b) => b.id).sort());
    for (const band of AGE_BANDS) {
      const { levels, intros } = BAND_CONTENT[band.id];
      for (let day = 1; day <= 24; day++) {
        const texts = levels[day];
        expect(texts, `${band.id} dag ${day}`).toHaveLength(3);
        for (const t of texts) expect(t.trim(), `${band.id} dag ${day}`).not.toBe('');
        expect(intros[day]?.trim(), `${band.id} ingress dag ${day}`).toBeTruthy();
      }
      expect(Object.keys(levels)).toHaveLength(24);
      expect(Object.keys(intros)).toHaveLength(24);
    }
  });

  it('byter ingress och nivåtexter men inget annat', () => {
    const door = buildAdventDoors().find((d) => d.day === 18)!;
    const a7 = doorForBand(door, 'a7');
    expect(a7.intro).toBe(BAND_CONTENT.a7.intros[18]);
    expect([a7.levelEasyText, a7.levelMediumText, a7.levelHardText]).toEqual([...BAND_CONTENT.a7.levels[18]]);
    expect({ ...a7, intro: '', levelEasyText: '', levelMediumText: '', levelHardText: '' }).toEqual({
      ...door,
      intro: '',
      levelEasyText: '',
      levelMediumText: '',
      levelHardText: '',
    });
    // Originalet ändras inte.
    expect(door.intro).not.toBe(a7.intro);
  });

  it('använder luckans egna texter utan indelning', () => {
    const door = buildAdventDoors()[0];
    expect(doorForBand(door, null)).toEqual(door);
  });
});
