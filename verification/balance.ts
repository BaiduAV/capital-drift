import { createGameState } from '../src/engine/init';
import { simulateDay } from '../src/engine/simulateDay';
import { quoteBuy, executeBuy } from '../src/engine/trading';
import { readBackup } from '../src/engine/persistence';
import { INITIAL_CASH } from '../src/engine/params';
import assert from 'node:assert/strict';

const plans = { cash: [0,0], deposit: [50,0], mixed: [25,50], stocks: [0,100] };
for (const [name, [cdb, etf]] of Object.entries(plans)) {
  for (const [runs, days] of [[512,63],[64,252],[1,2520]]) {
    const returns: number[] = [];
    let beatCDI = 0, losses = 0, crisisDays = 0, maxBytes = 0;
    for (let seed = 1; seed <= runs; seed++) {
      let state = createGameState(seed);
      for (const [id, qty] of [['CDB100', cdb], ['BOVA11', etf]] as const) {
        if (qty) assert(executeBuy(state, quoteBuy(state, id, qty)), id);
      }
      for (let d = 1; d <= days; d++) {
        const result = simulateDay(state);
        assert.deepEqual(result.warnings, []);
        assert(Number.isFinite(result.equityAfter));
        state = result.state;
        if (state.regime === 'CRISIS') crisisDays++;
        if (d % 252 === 0 || d === days) {
          const raw = JSON.stringify(state);
          maxBytes = Math.max(maxBytes, Buffer.byteLength(raw));
          state = readBackup(raw);
        }
      }
      const end = state.history.equity.at(-1)!;
      if (end > state.history.cdiAccumulated.at(-1)! + 1e-6) beatCDI++;
      if (end < INITIAL_CASH) losses++;
      returns.push((end / INITIAL_CASH - 1) * 100);
    }
    returns.sort((a,b) => a-b);
    const percentiles = [0.05,0.50,0.95].map(p => returns[Math.floor(p*runs)].toFixed(2));
    console.log(JSON.stringify({ name, runs, days, percentiles, beatCDI, losses, crisisDays, maxBytes }));
  }
}
