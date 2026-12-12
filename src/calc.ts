import type { GameConfig } from './config';

export interface RoamInput {
  minute: number;
  // Minions missed: full waves PLUS individual minions not already part of those waves
  wavesMissed: number;
  extraMelee: number;
  extraCaster: number;
  extraCannon: number;
  // Takedowns
  kills: number;
  assists: number;
  assistSharers: number;   // champions splitting the assist gold (including you)
  shutdownGold: number;
  plateGold: number;
  // XP
  laneXpSharers: number;   // champions who would have shared the lane XP with you (1 = solo)
  takedownXp: number;      // XP gained from takedowns (enter from the game; depends on levels)
  // Stardust
  stardustBefore: number;
  qBursts: number;
  eChampionKills: number;
  eMinionKills: number;
  eCannonKills: number;
  eMonsterKills: number;
  eChampionSeconds: number;
  rChampionsHit: number;
  stardustManual: number;     // manual correction (+/-)
  laneStardust: number;       // Stardust you estimate you would have gained staying in lane
}

export const EMPTY_INPUT: RoamInput = {
  minute: 6, wavesMissed: 0, extraMelee: 0, extraCaster: 0, extraCannon: 0,
  kills: 0, assists: 0, assistSharers: 1, shutdownGold: 0, plateGold: 0,
  laneXpSharers: 1, takedownXp: 0,
  stardustBefore: 0, qBursts: 0, eChampionKills: 0, eMinionKills: 0, eCannonKills: 0,
  eMonsterKills: 0, eChampionSeconds: 0, rChampionsHit: 0, stardustManual: 0, laneStardust: 0,
};

const n = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);

export function cannonGold(minute: number, c: GameConfig): number {
  const steps = Math.floor((n(minute) * 60) / c.cannonGoldStepSeconds);
  return Math.min(c.cannonGoldBase + steps * c.cannonGoldStep, c.cannonGoldMax);
}

export function cannonsInWaves(waves: number, minute: number, c: GameConfig): number {
  const every = minute < 15 ? c.cannonEveryNWaves[0] : minute < 25 ? c.cannonEveryNWaves[1] : c.cannonEveryNWaves[2];
  return Math.floor(n(waves) / every);
}

export function minionsMissed(i: RoamInput, c: GameConfig) {
  const w = Math.floor(n(i.wavesMissed));
  return {
    melee: w * c.meleePerWave + n(i.extraMelee),
    caster: w * c.casterPerWave + n(i.extraCaster),
    cannon: cannonsInWaves(w, i.minute, c) + n(i.extraCannon),
  };
}

export function calcGold(i: RoamInput, c: GameConfig) {
  const m = minionsMissed(i, c);
  const lost = m.melee * c.meleeGold + m.caster * c.casterGold + m.cannon * cannonGold(i.minute, c);
  const assistEach = (c.killGold * c.assistGoldPool) / Math.max(1, n(i.assistSharers));
  const gained = n(i.kills) * c.killGold + n(i.assists) * assistEach + n(i.shutdownGold) + n(i.plateGold);
  return { lost: Math.round(lost), gained: Math.round(gained), net: Math.round(gained - lost) };
}

export function calcXp(i: RoamInput, c: GameConfig) {
  const m = minionsMissed(i, c);
  const sharers = Math.min(Math.max(1, Math.floor(n(i.laneXpSharers))), c.xpShare.length);
  const share = c.xpShare[sharers - 1];
  const lost = (m.melee * c.meleeXp + m.caster * c.casterXp + m.cannon * c.cannonXp) * share;
  const gained = n(i.takedownXp);
  return { lost: Math.round(lost), gained: Math.round(gained), net: Math.round(gained - lost) };
}

/** Only kills INSIDE Singularity count; champion kills/assists elsewhere give no Stardust. */
export function calcStardust(i: RoamInput, c: GameConfig) {
  const gained =
    n(i.qBursts) * c.stardustQBurst +
    n(i.eChampionKills) * c.stardustEChampionKill +
    n(i.eMinionKills) * c.stardustEMinion +
    n(i.eCannonKills) * c.stardustECannon +
    n(i.eMonsterKills) * c.stardustEMonster +
    n(i.eChampionSeconds) * c.stardustEChampionSecond +
    n(i.rChampionsHit) * c.stardustRChampionHit +
    (Number.isFinite(i.stardustManual) ? i.stardustManual : 0);
  const before = n(i.stardustBefore);
  const after = Math.max(0, before + gained);
  const t = c.stardustEmpoweredR > 0 ? c.stardustEmpoweredR : 1;
  const progress = after % t;
  return {
    before, gained, after,
    lane: n(i.laneStardust),
    net: gained - n(i.laneStardust),
    empoweredReady: Math.floor(after / t),
    progress, toNext: t - progress, threshold: t,
  };
}

export function interpret(g: number, x: number, s: number): string {
  const word = (v: number) => (v > 0 ? 'ahead' : v < 0 ? 'behind' : 'even');
  const ups = [g, x, s].filter((v) => v > 0).length;
  const base = `Gold ${word(g)}, XP ${word(x)}, Stardust ${word(s)}.`;
  if (ups === 3) return `${base} The roam paid off in every resource.`;
  if (ups === 0) return `${base} Staying mid would have been better on every resource.`;
  return `${base} Mixed result: these resources have no fixed exchange rate, so weigh them against your game state (levels, item spikes, upcoming empowered R).`;
}
