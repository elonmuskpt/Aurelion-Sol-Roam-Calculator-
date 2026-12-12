# Aurelion Sol Roam Value Calculator

Compares a mid-lane roam with staying in lane, in Gold, XP and Stardust. React + TypeScript + Vite. Data is saved in your browser's localStorage. There is no backend.

## Run
```
npm install
npm run dev      # open the printed URL
npm test         # calculation tests
npm run build    # static build in dist/
```

## Structure
- `src/config.ts`: all game values, in one place
- `src/calc.ts`: pure calculation logic, with no UI code
- `src/calc.test.ts`: tests for gold, XP and Stardust
- `src/App.tsx`: user interface

## Accuracy
**All game values are UNVERIFIED.** The League wiki could not be reached from the build environment. The values were entered from knowledge of 2024–25 patches. Check them against the current patch notes and the wiki, then change them in `src/config.ts` or in the app's "Game values" panel. The Stardust values per event and the empowered-R threshold are the least certain.

## Notes
- Minions: "full waves" adds 3 melee and 3 casters per wave, plus cannons at the configured cadence. The "extra" fields hold only minions that are not already part of those waves, so nothing is counted twice.
- Cannon gold scales with the game minute you enter.
- Takedown XP depends on champion levels. Enter it from the game.
- Stardust counts only Stardust events. Kills and assists outside Singularity give none.
- Stardust if you had stayed in lane is your own estimate.
