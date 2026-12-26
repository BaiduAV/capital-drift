import { scenarios, type Scenario } from "./journey";
// ── Game initialization ──

import type { GameState, AssetState } from './types';
import { buildAssetCatalog } from './assets';
import { MACRO, INITIAL_CASH, INITIAL_REGIME, DIVIDENDS, MARGIN_CALL } from './params';
import { createRNG } from './rng';
import { initializeMonetaryPolicy } from './monetaryPolicy';
import { initializeFixedIncome } from './fixedIncome';
import { initializeYieldCurves } from './yieldCurves';
import { initDividendSchedules } from './dividends';

export function createGameState(seed: number, scenario?: Scenario): GameState {
  if (scenario) seed = scenarios[scenario].seed;
  const catalog = buildAssetCatalog(seed);
  const rng = createRNG(seed);
  // Advance rng past catalog init
  for (let i = 0; i < 100; i++) rng.next();

  const assets: Record<string, AssetState> = {};
  for (const [id, def] of Object.entries(catalog)) {
    assets[id] = {
      price: def.initialPrice,
      lastReturn: 0,
      haltedUntilDay: null,
      priceHistory: [def.initialPrice],
    };
  }

  const state: GameState = {
    saveVersion: 4,
    dayIndex: 0,
    cash: INITIAL_CASH,
    portfolio: {},
    assets,
    assetCatalog: catalog,
    macro: {
      baseRateAnnual: MACRO.baseRate.initial,
      inflationAnnual: MACRO.inflation.initial,
      fxUSDBRL: MACRO.fxUSDBRL.initial,
      activityAnnual: MACRO.activity.initial,
      riskIndex: MACRO.risk.initial,
    },
    regime: INITIAL_REGIME,
    calendar: {
      nextFiiPayDay: DIVIDENDS.fiiPeriodDays,
      nextStockPayDay: DIVIDENDS.stockPeriodDays,
    },
    credit: { watch: {} },
    history: { equity: [INITIAL_CASH], drawdown: [0], cdiAccumulated: [INITIAL_CASH], inflationAccumulated: [1] },
    seed,
    rngState: rng.state(),
    events: { active: [] },
    market: {
      sectors: {},
      newListingsCount: {},
    },
    ipoPipeline: [],
    achievements: {},
    marginCallSettings: {
      drawdownThreshold: MARGIN_CALL.drawdownThreshold,
      recoveryTarget: MARGIN_CALL.recoveryTarget,
    },
  };

  if (scenario) {
    const preset = scenarios[scenario];
    state.scenario = scenario;
    Object.assign(state.macro, { baseRateAnnual: preset.rate, inflationAnnual: preset.inflation,
      activityAnnual: preset.activity, riskIndex: preset.risk });
    state.regime = scenario === "shock" ? "CRISIS" : "BEAR";
  }
  // Initialize per-asset dividend schedules
  initDividendSchedules(state);
  initializeMonetaryPolicy(state);
  initializeYieldCurves(state);
  initializeFixedIncome(state);
  return state;
}
