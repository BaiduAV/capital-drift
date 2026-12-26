import { expect, it } from 'vitest';
import { createGameState } from '../init';
import { readBackup, loadGame, saveGame } from '../persistence';
import { simulateDay } from '../simulateDay';
import { journey, scenarios, scenarioIds } from '../journey';
import { explain } from '../explain';
import { buyFixture } from '../../test/factories/game';

it.each(scenarioIds)('plays and resumes %s past the deadline', id => {
  let state = createGameState(1, id);
  const preset = scenarios[id];
  expect(state.seed).toBe(preset.seed);
  expect(state.macro.baseRateAnnual).toBe(preset.rate);
  expect(journey(state).challenge?.result).toBe('pending');
  buyFixture(state, id === 'tightening' ? 'CDB110' : 'CDB100', 50);
  for (let i = 0; i < preset.days; i++) {
    const prev = state;
    state = simulateDay(state).state;
    expect(prev.dayIndex).toBe(i);
    if (i < 20) expect(state.regime).toBe(id === 'tightening' ? 'BEAR' : i < 10 ? 'CRISIS' : 'BULL');
    if (i === 6) state = readBackup(JSON.stringify(state));
  }
  const outcome = journey(state).challenge;
  expect(outcome?.result).toBe('won');
  expect(outcome?.realReturn).toBeTypeOf('number');
  expect(journey(simulateDay(state).state).challenge).toEqual(outcome);
  state.history.equity[preset.days] = 0;
  expect(journey(state).challenge?.result).toBe('lost');
});

it('keeps levels earned at eligible closes even after a drawdown', () => {
  const state = createGameState(1);
  expect(journey(state).level).toBe(1);
  state.history.equity = Array(758).fill(5000);
  for (const day of [1,21,126,756]) state.history.equity[day] = 7000;
  const { level, milestones } = journey(state);
  expect(level).toBe(4);
  expect(milestones.map(m => m.reached)).toEqual([21,126,756]);
});

it('rejects damaged files without changing the active save', () => {
  const state = createGameState(7);
  expect(saveGame(state).ok).toBe(true);
  for (const patch of [{saveVersion: 5}, {scenario:'other'}, {cash:-1}, {assets:{}}, {dayIndex: 99}]) {
    expect(() => readBackup(JSON.stringify({...state,...patch}))).toThrow();
  }
  expect(() => readBackup('{')).toThrow();
  expect(loadGame()?.seed).toBe(7);
});

it('explains the economic channels in both languages', () => {
  for (const type of ['RATE_CUT','INFLATION_UP','FISCAL_STRESS','FX_SHOCK','IPO_LISTED','MARGIN_CALL','FLASH_CRASH'] as const) {
    expect(explain(type,'pt-BR')).not.toBe(explain(type,'en'));
  }
});
