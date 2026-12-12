import { describe, it, expect } from 'vitest';
import { DEFAULT_CONFIG as C } from './config';
import { EMPTY_INPUT, calcGold, calcXp, calcStardust, cannonGold, minionsMissed } from './calc';

const inp = (o: Partial<typeof EMPTY_INPUT>) => ({ ...EMPTY_INPUT, ...o });

describe('gold', () => {
  it('cannon gold scales with time and caps', () => {
    expect(cannonGold(0, C)).toBe(60);
    expect(cannonGold(3, C)).toBe(66);
    expect(cannonGold(60, C)).toBe(90);
  });
  it('full waves plus individual minions are added, not double counted', () => {
    const m = minionsMissed(inp({ minute: 6, wavesMissed: 3, extraMelee: 1 }), C);
    expect(m).toEqual({ melee: 10, caster: 9, cannon: 1 });
  });
  it('net gold from lost minions and takedowns', () => {
    // 2 waves at min 6, no cannon: 6*21 + 6*14 = 210 lost; 1 kill + 1 assist split by 2 = 300 + 75
    const g = calcGold(inp({ minute: 6, wavesMissed: 2, kills: 1, assists: 1, assistSharers: 2, plateGold: 160 }), C);
    expect(g).toEqual({ lost: 210, gained: 535, net: 325 });
  });
});

describe('xp', () => {
  it('lost XP from minions, solo', () => {
    const x = calcXp(inp({ wavesMissed: 1, takedownXp: 300 }), C);
    expect(x.lost).toBe(Math.round(3 * 60.45 + 3 * 29.76));
    expect(x.net).toBe(300 - x.lost);
  });
  it('sharing reduces lost XP', () => {
    expect(calcXp(inp({ wavesMissed: 1, laneXpSharers: 2 }), C).lost)
      .toBeLessThan(calcXp(inp({ wavesMissed: 1 }), C).lost);
  });
});

describe('stardust', () => {
  it('counts only stardust sources, not kills/assists', () => {
    const s = calcStardust(inp({ kills: 3, assists: 2 }), C);
    expect(s.gained).toBe(0);
  });
  it('sums sources, manual correction and progress', () => {
    const s = calcStardust(inp({ stardustBefore: 70, qBursts: 2, eChampionKills: 1, rChampionsHit: 2, stardustManual: -1, laneStardust: 3 }), C);
    expect(s.gained).toBe(2 + 5 + 2 - 1);
    expect(s.after).toBe(78);
    expect(s.empoweredReady).toBe(1);
    expect(s.progress).toBe(3);
    expect(s.net).toBe(5);
  });
});
