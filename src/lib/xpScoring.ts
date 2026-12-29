import type { ExplanationAidKey } from '../types';

export const HINT_COSTS: readonly [number, number, number] = [15, 15, 15];
export const EXPLANATION_COST = 15;
export const CLEAN_SOLVE_BONUS = 25;

export const EXPLANATION_KEYS: readonly ExplanationAidKey[] = [
  'conceptDeep',
  'clauseArch',
  'pitfalls',
];

export interface XpBreakdown {
  baseXp: number;
  hintPenalty: number;
  explanationPenalty: number;
  totalDeduction: number;
  cleanBonus: number;
  floorXp: number;
  netXp: number;
  isCleanSolve: boolean;
}

export function computeHintPenalty(hintsUsed: number): number {
  const count = Math.max(0, Math.min(3, Math.floor(hintsUsed || 0)));
  let total = 0;
  for (let i = 0; i < count; i += 1) {
    total += HINT_COSTS[i];
  }
  return total;
}

export function computeExplanationPenalty(explanationsUsed: number): number {
  const count = Math.max(0, Math.min(3, Math.floor(explanationsUsed || 0)));
  return count * EXPLANATION_COST;
}

export function computeNetXpBreakdown(params: {
  baseXp: number;
  hintsUsed: number;
  explanationsUsed: number;
  isCustomScenario?: boolean;
}): XpBreakdown {
  const baseXp = Math.max(20, Math.round(params.baseXp || 100));

  if (params.isCustomScenario) {
    const hintPenalty = Math.min(1, Math.max(0, params.hintsUsed || 0)) * EXPLANATION_COST;
    const floorXp = 20;
    const netXp = Math.max(floorXp, baseXp - hintPenalty);
    return {
      baseXp,
      hintPenalty,
      explanationPenalty: 0,
      totalDeduction: hintPenalty,
      cleanBonus: 0,
      floorXp,
      netXp,
      isCleanSolve: hintPenalty === 0,
    };
  }

  const hintsCount = Math.max(0, Math.min(3, Math.floor(params.hintsUsed || 0)));
  const expCount = Math.max(0, Math.min(3, Math.floor(params.explanationsUsed || 0)));
  const hintPenalty = computeHintPenalty(hintsCount);
  const explanationPenalty = computeExplanationPenalty(expCount);
  const totalDeduction = hintPenalty + explanationPenalty;
  const isCleanSolve = hintsCount === 0 && expCount === 0;
  const cleanBonus = isCleanSolve ? CLEAN_SOLVE_BONUS : 0;
  const floorXp = Math.max(20, Math.round(baseXp * 0.2));
  const netXp = Math.max(floorXp, baseXp - totalDeduction + cleanBonus);

  return {
    baseXp,
    hintPenalty,
    explanationPenalty,
    totalDeduction,
    cleanBonus,
    floorXp,
    netXp,
    isCleanSolve,
  };
}

export interface TaskAidState {
  hintsUsed: number;
  unlockedExplanations: ExplanationAidKey[];
}

const AID_STORAGE_KEY = 'querycraft_task_aid_state_v1';
const TICKET_DRAFTS_KEY = 'querycraft_ticket_drafts_v1';
const CHALLENGE_DRAFTS_KEY = 'querycraft_challenge_drafts_v1';
const LAST_CHALLENGE_KEY = 'querycraft_last_challenge_id_v1';
const LAST_TICKET_KEY = 'querycraft_last_ticket_id_v1';

function readStorageMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, T>) : {};
  } catch {
    return {};
  }
}

function writeStorageMap<T>(key: string, data: Record<string, T>): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export function getTaskAidState(taskId: string): TaskAidState {
  const all = readStorageMap<TaskAidState>(AID_STORAGE_KEY);
  const entry = all[taskId];
  if (!entry) return { hintsUsed: 0, unlockedExplanations: [] };
  return {
    hintsUsed: Math.max(0, Math.min(3, Number(entry.hintsUsed) || 0)),
    unlockedExplanations: Array.isArray(entry.unlockedExplanations)
      ? entry.unlockedExplanations.filter((k): k is ExplanationAidKey =>
          EXPLANATION_KEYS.includes(k as ExplanationAidKey)
        )
      : [],
  };
}

export function saveTaskAidState(taskId: string, state: TaskAidState): void {
  const all = readStorageMap<TaskAidState>(AID_STORAGE_KEY);
  all[taskId] = state;
  writeStorageMap(AID_STORAGE_KEY, all);
}

export function clearAllTaskAidStates(): void {
  try {
    localStorage.removeItem(AID_STORAGE_KEY);
    localStorage.removeItem(TICKET_DRAFTS_KEY);
    localStorage.removeItem(CHALLENGE_DRAFTS_KEY);
    localStorage.removeItem(LAST_CHALLENGE_KEY);
    localStorage.removeItem(LAST_TICKET_KEY);
  } catch {
    // ignore
  }
}

export function getTicketDraft(ticketId: string): string | null {
  const drafts = readStorageMap<string>(TICKET_DRAFTS_KEY);
  return typeof drafts[ticketId] === 'string' ? drafts[ticketId] : null;
}

export function saveTicketDraft(ticketId: string, sql: string, starterSql: string): void {
  const drafts = readStorageMap<string>(TICKET_DRAFTS_KEY);
  if (sql.trim() === starterSql.trim() || !sql.trim()) {
    delete drafts[ticketId];
  } else {
    drafts[ticketId] = sql;
  }
  writeStorageMap(TICKET_DRAFTS_KEY, drafts);
}

export function getChallengeDraft(challengeId: string): string | null {
  const drafts = readStorageMap<string>(CHALLENGE_DRAFTS_KEY);
  return typeof drafts[challengeId] === 'string' ? drafts[challengeId] : null;
}

export function saveChallengeDraft(challengeId: string, sql: string, starterSql: string): void {
  const drafts = readStorageMap<string>(CHALLENGE_DRAFTS_KEY);
  if (sql.trim() === starterSql.trim() || !sql.trim()) {
    delete drafts[challengeId];
  } else {
    drafts[challengeId] = sql;
  }
  writeStorageMap(CHALLENGE_DRAFTS_KEY, drafts);
}

export function getInProgressTicketIds(): Set<string> {
  const drafts = readStorageMap<string>(TICKET_DRAFTS_KEY);
  return new Set(Object.keys(drafts));
}

export function getLastActiveChallengeId(): string | null {
  try {
    return localStorage.getItem(LAST_CHALLENGE_KEY);
  } catch {
    return null;
  }
}

export function saveLastActiveChallengeId(challengeId: string): void {
  try {
    localStorage.setItem(LAST_CHALLENGE_KEY, challengeId);
  } catch {
    // ignore
  }
}

export function getLastActiveTicketId(): string | null {
  try {
    return localStorage.getItem(LAST_TICKET_KEY);
  } catch {
    return null;
  }
}

export function saveLastActiveTicketId(ticketId: string): void {
  try {
    localStorage.setItem(LAST_TICKET_KEY, ticketId);
  } catch {
    // ignore
  }
}
