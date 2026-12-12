/**
 * GAME VALUES — edit here (or in the app's "Game values" panel) when a patch changes them.
 *
 * VERIFICATION STATUS: the official/community wiki could not be reached while this was built,
 * so every value below is UNVERIFIED and was entered from the developer's knowledge of
 * League of Legends (around 2024–2025 patches). Check them against the current patch notes
 * (https://www.leagueoflegends.com/news/tags/patch-notes/) and the League wiki
 * (https://wiki.leagueoflegends.com/en-us/Aurelion_Sol, .../Minion_(League_of_Legends)).
 */
export interface GameConfig {
  patch: string;
  // Minion gold
  meleeGold: number;
  casterGold: number;
  cannonGoldBase: number;      // cannon gold at game start
  cannonGoldStep: number;      // cannon gold gained per step
  cannonGoldStepSeconds: number;
  cannonGoldMax: number;
  // Minion XP (one champion nearby)
  meleeXp: number;
  casterXp: number;
  cannonXp: number;
  /** XP each champion receives as a share of the full value, index = champions nearby - 1 */
  xpShare: number[];
  // Wave composition
  meleePerWave: number;
  casterPerWave: number;
  /** a cannon spawns every N waves: before minute 15, before minute 25, from minute 25 on */
  cannonEveryNWaves: [number, number, number];
  // Champion takedowns
  killGold: number;
  assistGoldPool: number;      // share of kill gold split between assisters
  // Aurelion Sol Stardust (passive: Cosmic Creator)
  stardustQBurst: number;          // per champion hit by a Breath of Light burst
  stardustEChampionKill: number;   // per enemy champion killed inside Singularity
  stardustEMinion: number;         // per melee/caster minion killed inside Singularity
  stardustECannon: number;         // per cannon/super minion killed inside Singularity
  stardustEMonster: number;        // per large monster killed inside Singularity
  stardustEChampionSecond: number; // per second an enemy champion stays inside Singularity
  stardustRChampionHit: number;    // per champion hit by Falling Star
  stardustEmpoweredR: number;      // Stardust per empowered ultimate (The Skies Descend)
}

export const DEFAULT_CONFIG: GameConfig = {
  patch: 'unverified (entered from 2024–25 patch knowledge)',
  meleeGold: 21,
  casterGold: 14,
  cannonGoldBase: 60,
  cannonGoldStep: 3,
  cannonGoldStepSeconds: 90,
  cannonGoldMax: 90,
  meleeXp: 60.45,
  casterXp: 29.76,
  cannonXp: 93.6,
  xpShare: [1, 0.6515, 0.4343, 0.3257, 0.2606],
  meleePerWave: 3,
  casterPerWave: 3,
  cannonEveryNWaves: [3, 2, 1],
  killGold: 300,
  assistGoldPool: 0.5,
  stardustQBurst: 1,
  stardustEChampionKill: 5,
  stardustEMinion: 1,
  stardustECannon: 1,
  stardustEMonster: 1,
  stardustEChampionSecond: 0,
  stardustRChampionHit: 1,
  stardustEmpoweredR: 75,
};
