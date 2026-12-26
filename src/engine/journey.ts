import type { GameState, RegimeId } from './types';
import { INITIAL_CASH } from './params';

export const scenarioIds = ['shock', 'tightening'] as const;
export type Scenario = typeof scenarioIds[number];
export const scenarios = {
  shock: {
    seed: 202003, days: 63, gain: 0.005, rate: .04, inflation: .035, risk: .8, activity: -.04,
    'pt-BR': 'Março de 2020 · 10 pregões de crise e 10 de recuperação com juros baixos.',
    en: 'March 2020 · 10 crisis sessions and 10 recovery sessions with low rates.',
  },
  tightening: {
    seed: 202203, days: 126, gain: .08, rate: .1375, inflation: .10, risk: .55, activity: 0,
    'pt-BR': 'Brasil em 2022 · Inflação alta, Selic inicial de 13,75% e 21 pregões de baixa.',
    en: 'Brazil in 2022 · High inflation, 13.75% starting Selic and 21 bear sessions.',
  },
};

export function scriptedRegime({ scenario, dayIndex }: GameState): RegimeId | undefined {
  if (scenario === 'shock' && dayIndex < 20) return dayIndex < 10 ? 'CRISIS' : 'BULL';
  if (scenario === 'tightening' && dayIndex < 21) return 'BEAR';
}

// Closing values keep earned milestones and challenge outcomes stable across trades and fast-forward.
export function journey(state: GameState) {
  const { equity, inflationAccumulated } = state.history;
  const milestones = [
    { day: 21, gain: .005 }, { day: 126, gain: .05 }, { day: 756, gain: .30 },
  ].map(({ day, gain }) => {
    const target = INITIAL_CASH * (1 + gain);
    const reached = equity.findIndex((value, i) => i >= day && value >= target);
    return { day, target, reached };
  });
  const level = 1 + milestones.filter(m => m.reached >= 0).length;
  const scenario = state.scenario && scenarios[state.scenario];
  if (!scenario) return { milestones, level };
  const target = INITIAL_CASH * (1 + scenario.gain);
  const close = equity[scenario.days];
  const inflation = inflationAccumulated?.[scenario.days];
  const result = close === undefined ? 'pending' : close >= target ? 'won' : 'lost';
  return { milestones, level, challenge: { ...scenario, target, result, close,
    realReturn: inflation ? close / INITIAL_CASH / inflation - 1 : undefined } };
}
