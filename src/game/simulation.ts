import { CAREERS, EVENTS, STAT_KEYS, type Career, type EventCard, type StatChanges, type StatName } from './content';

export type Gender = '남자' | '여자';
export type Phase = 'event' | 'result';

export interface LifeRecord {
  turn: number;
  eventTitle: string;
  choiceLabel: string;
  changes: StatChanges;
}

export interface LifeState {
  gender: Gender;
  stats: Record<StatName, number>;
  turn: number;
  phase: Phase;
  event: EventCard;
  lastChoice?: number;
  lastChanges?: StatChanges;
  history: LifeRecord[];
}

export function createLife(gender: Gender, random = Math.random): LifeState {
  const stats = Object.fromEntries(
    STAT_KEYS.map((name) => [name, 40 + Math.floor(random() * 21)]),
  ) as Record<StatName, number>;

  return {
    gender,
    stats,
    turn: 1,
    phase: 'event',
    event: pickEvent(random),
    history: [],
  };
}

export function applyChoice(state: LifeState, choiceIndex: number): LifeState {
  if (state.phase !== 'event' || (choiceIndex !== 0 && choiceIndex !== 1)) return state;

  const choice = state.event.choices[choiceIndex];
  const stats = { ...state.stats };
  const actualChanges: StatChanges = {};

  for (const [name, amount] of Object.entries(choice.changes) as [StatName, number][]) {
    const next = Math.max(0, Math.min(100, stats[name] + amount));
    actualChanges[name] = next - stats[name];
    stats[name] = next;
  }

  const history: LifeRecord[] = [
    ...state.history,
    { turn: state.turn, eventTitle: state.event.title, choiceLabel: choice.label, changes: actualChanges },
  ];

  return { ...state, stats, history, lastChoice: choiceIndex, lastChanges: actualChanges, phase: 'result' };
}

export function advanceLife(state: LifeState, random = Math.random): LifeState {
  if (state.phase !== 'result' || state.turn >= 12) return state;
  return {
    ...state,
    turn: state.turn + 1,
    event: pickEvent(random),
    phase: 'event',
    lastChoice: undefined,
    lastChanges: undefined,
  };
}

export function careerPotential(stats: Record<StatName, number>): { career: Career; score: number }[] {
  return CAREERS.map((career) => ({
    career,
    score: Object.entries(career.weights).reduce(
      (total, [name, weight]) => total + stats[name as StatName] * (weight ?? 0),
      0,
    ),
  })).sort((a, b) => b.score - a.score);
}

export function ageForTurn(turn: number): string {
  const totalMonths = turn;
  return `${Math.floor(totalMonths / 12)}세 ${totalMonths % 12}개월`;
}

function pickEvent(random: () => number): EventCard {
  return EVENTS[Math.min(EVENTS.length - 1, Math.floor(random() * EVENTS.length))];
}
