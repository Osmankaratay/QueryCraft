import { BADGES } from '../data/gamification';
import type { CustomScenario, DatasetId, SkillTier, UserProfile } from '../types';
import { clearAllTaskAidStates, computeNetXpBreakdown } from './xpScoring';

const PROFILE_ID_KEY = 'querycraft_profile_id';
const CACHED_PROFILE_KEY = 'querycraft_cached_profile';
const CACHED_SCENARIOS_KEY = 'querycraft_cached_scenarios';

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function getStoredProfileId(): string | null {
  try {
    return localStorage.getItem(PROFILE_ID_KEY);
  } catch {
    return null;
  }
}

export function setStoredProfileId(id: string): void {
  try {
    localStorage.setItem(PROFILE_ID_KEY, id);
  } catch {
    // ignore
  }
}

export function getCachedProfile(): UserProfile | null {
  return readJson<UserProfile>(CACHED_PROFILE_KEY);
}

function saveProfile(profile: UserProfile): void {
  writeJson(CACHED_PROFILE_KEY, profile);
  setStoredProfileId(profile.id);
}

function getBadgeLabel(badgeId: string): string {
  return BADGES.find((b) => b.id === badgeId)?.name ?? badgeId;
}

function evaluateBadgesLocally(
  profile: UserProfile,
  solvedTier?: SkillTier,
  usedIndexOpt?: boolean
): string[] {
  const badges = new Set(profile.unlockedBadgeIds);
  const solved = new Set(profile.solvedChallengeIds);
  const solvedTickets = new Set(profile.solvedTicketIds ?? []);

  if (solved.size >= 1 || solvedTickets.size >= 1) badges.add('first_query');
  if ((profile.exploredDatasets?.length ?? 0) >= 3) badges.add('data_explorer');
  if (['c01', 'c02', 'c03', 'c04'].every((id) => solved.has(id))) badges.add('tier1_complete');
  if (['c05', 'c06', 'c07', 'c08', 'c21'].every((id) => solved.has(id))) badges.add('tier2_complete');
  if (['c09', 'c10', 'c11', 'c12', 'c22'].every((id) => solved.has(id))) badges.add('tier3_complete');
  if (['c13', 'c14', 'c15', 'c16', 'c23'].every((id) => solved.has(id))) badges.add('tier4_complete');
  if (['c17', 'c18', 'c19', 'c20', 'c24'].every((id) => solved.has(id))) badges.add('tier5_complete');

  if (profile.hintFreeSolves >= 5) badges.add('hint_purist');
  if (['c17', 'c18', 'c19', 'c24'].some((id) => solved.has(id))) badges.add('window_wizard');
  if (solved.has('c20') || usedIndexOpt) badges.add('index_optimizer');
  if (profile.streak >= 5) badges.add('streak_7');
  if ((profile.completedLessonIds?.length ?? 0) >= 8) badges.add('lesson_scholar');
  if (solved.size >= 36) badges.add('zero_to_expert');
  if (solvedTickets.size >= 10) badges.add('ticket_triager');
  if (solvedTickets.size >= 50) badges.add('ticket_specialist');
  if (solvedTier === 5 && profile.xp >= 2000) badges.add('expert_architect');

  return Array.from(badges);
}

function createDefaultLocalProfile(): UserProfile {
  const existingId = getStoredProfileId();
  const profile: UserProfile = {
    id: existingId || `local_${Date.now().toString(36)}`,
    displayName: 'SQL Learner',
    handle: '@sql_learner',
    roleGoal: 'Analytics Engineer',
    isGuest: false,
    xp: 0,
    streak: 0,
    solvedChallengeIds: [],
    solvedTicketIds: [],
    completedLessonIds: [],
    exploredDatasets: [],
    hintFreeSolves: 0,
    totalAttempts: 0,
    successfulSolves: 0,
    unlockedBadgeIds: [],
    solvedCustomScenarioIds: [],
    activityLog: [],
    lastActiveAt: new Date().toISOString(),
    isSeeded: false,
  };
  saveProfile(profile);
  return profile;
}

function normalizeProfile(raw: Partial<UserProfile>): UserProfile {
  const fallback = createDefaultLocalProfile();
  return {
    ...fallback,
    ...raw,
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : fallback.id,
    displayName:
      typeof raw.displayName === 'string' && raw.displayName.trim()
        ? raw.displayName.trim()
        : fallback.displayName,
    handle:
      typeof raw.handle === 'string' && raw.handle.trim()
        ? raw.handle.startsWith('@')
          ? raw.handle.trim()
          : `@${raw.handle.trim()}`
        : fallback.handle,
    roleGoal:
      typeof raw.roleGoal === 'string' && raw.roleGoal.trim()
        ? raw.roleGoal.trim()
        : fallback.roleGoal,
    isGuest: false,
    xp: typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? Math.max(0, raw.xp) : 0,
    streak: typeof raw.streak === 'number' && Number.isFinite(raw.streak) ? Math.max(0, raw.streak) : 0,
    solvedChallengeIds: Array.isArray(raw.solvedChallengeIds) ? raw.solvedChallengeIds : [],
    solvedTicketIds: Array.isArray(raw.solvedTicketIds) ? raw.solvedTicketIds : [],
    completedLessonIds: Array.isArray(raw.completedLessonIds) ? raw.completedLessonIds : [],
    exploredDatasets: Array.isArray(raw.exploredDatasets) ? raw.exploredDatasets : [],
    hintFreeSolves: typeof raw.hintFreeSolves === 'number' ? Math.max(0, raw.hintFreeSolves) : 0,
    totalAttempts: typeof raw.totalAttempts === 'number' ? Math.max(0, raw.totalAttempts) : 0,
    successfulSolves: typeof raw.successfulSolves === 'number' ? Math.max(0, raw.successfulSolves) : 0,
    unlockedBadgeIds: Array.isArray(raw.unlockedBadgeIds) ? raw.unlockedBadgeIds : [],
    solvedCustomScenarioIds: Array.isArray(raw.solvedCustomScenarioIds)
      ? raw.solvedCustomScenarioIds
      : [],
    activityLog: Array.isArray(raw.activityLog) ? raw.activityLog : [],
    lastActiveAt: typeof raw.lastActiveAt === 'string' ? raw.lastActiveAt : new Date().toISOString(),
    isSeeded: false,
  };
}

export async function fetchOrCreateProfile(): Promise<UserProfile> {
  const cached = getCachedProfile();
  if (cached) {
    const normalized = normalizeProfile(cached);
    saveProfile(normalized);
    return normalized;
  }
  return createDefaultLocalProfile();
}

export async function updateProfileDetails(payload: {
  id: string;
  displayName: string;
  handle: string;
  roleGoal: string;
}): Promise<UserProfile> {
  const base = getCachedProfile() ?? createDefaultLocalProfile();
  const cleanHandle = payload.handle.trim().replace(/^@+/, '') || 'sql_learner';
  const updated: UserProfile = {
    ...base,
    id: payload.id || base.id,
    displayName: payload.displayName.trim() || base.displayName,
    handle: `@${cleanHandle}`,
    roleGoal: payload.roleGoal.trim() || base.roleGoal,
    isGuest: false,
    lastActiveAt: new Date().toISOString(),
  };
  saveProfile(updated);
  return updated;
}

export async function recordDatasetExplored(
  userId: string,
  datasetId: DatasetId
): Promise<{ profile: UserProfile; newlyUnlockedBadges: string[] } | null> {
  const base = getCachedProfile() ?? createDefaultLocalProfile();
  const profile: UserProfile = {
    ...base,
    id: userId || base.id,
    exploredDatasets: [...(base.exploredDatasets ?? [])],
    unlockedBadgeIds: [...(base.unlockedBadgeIds ?? [])],
    activityLog: [...(base.activityLog ?? [])],
  };
  const prevBadges = new Set(profile.unlockedBadgeIds);
  if (!profile.exploredDatasets.includes(datasetId)) {
    profile.exploredDatasets.push(datasetId);
  }
  profile.unlockedBadgeIds = evaluateBadgesLocally(profile);
  const newlyUnlockedBadges = profile.unlockedBadgeIds.filter((b) => !prevBadges.has(b));
  for (const badgeId of newlyUnlockedBadges) {
    profile.activityLog.unshift({
      id: `badge_${Date.now()}_${badgeId}`,
      timestamp: new Date().toISOString(),
      type: 'badge',
      label: `Unlocked badge: ${getBadgeLabel(badgeId)}`,
      xpDelta: 0,
    });
  }
  profile.activityLog = profile.activityLog.slice(0, 40);
  saveProfile(profile);
  return { profile, newlyUnlockedBadges };
}

export async function completeLesson(
  userId: string,
  lessonId: string,
  lessonTitle: string
): Promise<{ profile: UserProfile; awardedXp: number; newlyUnlockedBadges: string[] }> {
  const base = getCachedProfile() ?? createDefaultLocalProfile();
  const profile: UserProfile = {
    ...base,
    id: userId || base.id,
    completedLessonIds: [...(base.completedLessonIds ?? [])],
    unlockedBadgeIds: [...(base.unlockedBadgeIds ?? [])],
    activityLog: [...(base.activityLog ?? [])],
  };
  const prevBadges = new Set(profile.unlockedBadgeIds);
  let awardedXp = 0;

  if (!profile.completedLessonIds.includes(lessonId)) {
    profile.completedLessonIds.push(lessonId);
    awardedXp = 30;
    profile.xp += awardedXp;
    profile.activityLog.unshift({
      id: `lesson_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'solve',
      label: `Completed lesson: ${lessonTitle || lessonId}`,
      xpDelta: awardedXp,
    });
  }

  profile.unlockedBadgeIds = evaluateBadgesLocally(profile);
  const newlyUnlockedBadges = profile.unlockedBadgeIds.filter((b) => !prevBadges.has(b));
  for (const badgeId of newlyUnlockedBadges) {
    profile.activityLog.unshift({
      id: `badge_${Date.now()}_${badgeId}`,
      timestamp: new Date().toISOString(),
      type: 'badge',
      label: `Unlocked badge: ${getBadgeLabel(badgeId)}`,
      xpDelta: 0,
    });
  }
  profile.activityLog = profile.activityLog.slice(0, 40);
  profile.lastActiveAt = new Date().toISOString();

  saveProfile(profile);
  return { profile, awardedXp, newlyUnlockedBadges };
}

export async function recordSolve(payload: {
  userId: string;
  challengeId: string;
  challengeTitle: string;
  baseXp: number;
  hintsUsed: number;
  explanationsUsed?: number;
  tier?: SkillTier;
  isCustomScenario?: boolean;
  isTicket?: boolean;
}): Promise<{ profile: UserProfile; awardedXp: number; newlyUnlockedBadges: string[] }> {
  const base = getCachedProfile() ?? createDefaultLocalProfile();
  const profile: UserProfile = {
    ...base,
    id: payload.userId || base.id,
    solvedChallengeIds: [...(base.solvedChallengeIds ?? [])],
    solvedTicketIds: [...(base.solvedTicketIds ?? [])],
    solvedCustomScenarioIds: [...(base.solvedCustomScenarioIds ?? [])],
    unlockedBadgeIds: [...(base.unlockedBadgeIds ?? [])],
    activityLog: [...(base.activityLog ?? [])],
  };

  const now = new Date().toISOString();
  profile.totalAttempts += 1;
  profile.lastActiveAt = now;

  let awardedXp = 0;
  const prevBadges = new Set(profile.unlockedBadgeIds);

  if (payload.isCustomScenario) {
    if (!profile.solvedCustomScenarioIds.includes(payload.challengeId)) {
      const breakdown = computeNetXpBreakdown({
        baseXp: payload.baseXp || 100,
        hintsUsed: payload.hintsUsed || 0,
        explanationsUsed: 0,
        isCustomScenario: true,
      });
      profile.solvedCustomScenarioIds.push(payload.challengeId);
      awardedXp = breakdown.netXp;
      profile.xp += awardedXp;
      profile.successfulSolves += 1;
      profile.streak += 1;
      profile.activityLog.unshift({
        id: `act_${Date.now()}`,
        timestamp: now,
        type: 'solve',
        label: `Solved scenario: ${payload.challengeTitle || payload.challengeId}`,
        xpDelta: awardedXp,
      });

      const scenarios = readJson<CustomScenario[]>(CACHED_SCENARIOS_KEY) ?? [];
      const updatedScenarios = scenarios.map((s) =>
        s.id === payload.challengeId ? { ...s, solvedByCount: (s.solvedByCount ?? 0) + 1 } : s
      );
      writeJson(CACHED_SCENARIOS_KEY, updatedScenarios);
    }
  } else if (payload.isTicket) {
    if (!profile.solvedTicketIds!.includes(payload.challengeId)) {
      const breakdown = computeNetXpBreakdown({
        baseXp: payload.baseXp || 100,
        hintsUsed: payload.hintsUsed || 0,
        explanationsUsed: payload.explanationsUsed || 0,
        isCustomScenario: false,
      });
      awardedXp = breakdown.netXp;

      profile.solvedTicketIds!.push(payload.challengeId);
      profile.xp += awardedXp;
      profile.successfulSolves += 1;
      profile.streak += 1;
      if (breakdown.isCleanSolve) {
        profile.hintFreeSolves += 1;
      }

      profile.activityLog.unshift({
        id: `act_${Date.now()}`,
        timestamp: now,
        type: 'solve',
        label: `Resolved ticket ${payload.challengeTitle || payload.challengeId}`,
        xpDelta: awardedXp,
        tier: payload.tier,
      });
    }
  } else if (!profile.solvedChallengeIds.includes(payload.challengeId)) {
    const breakdown = computeNetXpBreakdown({
      baseXp: payload.baseXp || 100,
      hintsUsed: payload.hintsUsed || 0,
      explanationsUsed: payload.explanationsUsed || 0,
      isCustomScenario: false,
    });
    awardedXp = breakdown.netXp;

    profile.solvedChallengeIds.push(payload.challengeId);
    profile.xp += awardedXp;
    profile.successfulSolves += 1;
    profile.streak += 1;
    if (breakdown.isCleanSolve) {
      profile.hintFreeSolves += 1;
    }

    profile.activityLog.unshift({
      id: `act_${Date.now()}`,
      timestamp: now,
      type: 'solve',
      label: `Solved ${payload.challengeTitle || payload.challengeId}`,
      xpDelta: awardedXp,
      tier: payload.tier,
    });
  }

  profile.unlockedBadgeIds = evaluateBadgesLocally(
    profile,
    payload.tier,
    payload.challengeId === 'c20'
  );
  const newlyUnlockedBadges = profile.unlockedBadgeIds.filter((b) => !prevBadges.has(b));
  for (const badgeId of newlyUnlockedBadges) {
    profile.activityLog.unshift({
      id: `badge_${Date.now()}_${badgeId}`,
      timestamp: now,
      type: 'badge',
      label: `Unlocked badge: ${getBadgeLabel(badgeId)}`,
      xpDelta: 0,
    });
  }
  profile.activityLog = profile.activityLog.slice(0, 40);

  saveProfile(profile);
  return { profile, awardedXp, newlyUnlockedBadges };
}

export async function recordFailedAttempt(userId: string): Promise<UserProfile | null> {
  const base = getCachedProfile();
  if (!base) return null;
  const updated: UserProfile = {
    ...base,
    id: userId || base.id,
    totalAttempts: base.totalAttempts + 1,
    lastActiveAt: new Date().toISOString(),
  };
  saveProfile(updated);
  return updated;
}

export async function resetUserProgress(userId: string): Promise<UserProfile> {
  const base = getCachedProfile() ?? createDefaultLocalProfile();
  const resetProfile: UserProfile = {
    ...base,
    id: userId || base.id,
    xp: 0,
    streak: 0,
    solvedChallengeIds: [],
    solvedTicketIds: [],
    completedLessonIds: [],
    exploredDatasets: [],
    hintFreeSolves: 0,
    totalAttempts: 0,
    successfulSolves: 0,
    unlockedBadgeIds: [],
    solvedCustomScenarioIds: [],
    activityLog: [],
    lastActiveAt: new Date().toISOString(),
  };
  clearAllTaskAidStates();
  saveProfile(resetProfile);
  return resetProfile;
}

export async function fetchCustomScenarios(): Promise<CustomScenario[]> {
  return readJson<CustomScenario[]>(CACHED_SCENARIOS_KEY) ?? [];
}

export async function createCustomScenario(payload: {
  title: string;
  datasetId: DatasetId;
  goalCategory: string;
  difficulty: CustomScenario['difficulty'];
  prompt: string;
  starterSql: string;
  solutionSql: string;
  hint: string;
  creatorId: string;
  creatorName: string;
}): Promise<{ scenario: CustomScenario; profile?: UserProfile }> {
  const scenario: CustomScenario = {
    id: `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: payload.title.trim(),
    datasetId: payload.datasetId,
    goalCategory: payload.goalCategory,
    difficulty: payload.difficulty,
    prompt: payload.prompt.trim(),
    starterSql: payload.starterSql,
    solutionSql: payload.solutionSql,
    hint: payload.hint.trim(),
    creatorId: payload.creatorId,
    creatorName: payload.creatorName,
    createdAt: new Date().toISOString(),
    solvedByCount: 0,
  };

  const existing = readJson<CustomScenario[]>(CACHED_SCENARIOS_KEY) ?? [];
  writeJson(CACHED_SCENARIOS_KEY, [scenario, ...existing]);

  const base = getCachedProfile();
  let updatedProfile: UserProfile | undefined;
  if (base) {
    updatedProfile = {
      ...base,
      xp: base.xp + 50,
      activityLog: [
        {
          id: `scen_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'scenario_created' as const,
          label: `Created custom scenario: ${scenario.title}`,
          xpDelta: 50,
        },
        ...(base.activityLog ?? []),
      ].slice(0, 40),
      lastActiveAt: new Date().toISOString(),
    };
    saveProfile(updatedProfile);
  }

  return { scenario, profile: updatedProfile };
}

export async function deleteCustomScenario(id: string): Promise<void> {
  const existing = readJson<CustomScenario[]>(CACHED_SCENARIOS_KEY) ?? [];
  writeJson(
    CACHED_SCENARIOS_KEY,
    existing.filter((s) => s.id !== id)
  );
}

export interface ProgressBackupPayload {
  version: 1;
  app: 'QueryCraft';
  exportedAt: string;
  profile: UserProfile;
  customScenarios: CustomScenario[];
}

export function exportProgressBackup(): string {
  const profile = getCachedProfile() ?? createDefaultLocalProfile();
  const customScenarios = readJson<CustomScenario[]>(CACHED_SCENARIOS_KEY) ?? [];
  const payload: ProgressBackupPayload = {
    version: 1,
    app: 'QueryCraft',
    exportedAt: new Date().toISOString(),
    profile,
    customScenarios,
  };
  return JSON.stringify(payload, null, 2);
}

export function importProgressBackup(rawJson: string): {
  profile: UserProfile;
  customScenarios: CustomScenario[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON file. Please select a valid QueryCraft backup.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Unrecognized backup format.');
  }

  const record = parsed as Record<string, unknown>;
  const rawProfile = (record.profile && typeof record.profile === 'object'
    ? record.profile
    : record) as Partial<UserProfile>;

  if (
    typeof rawProfile.xp !== 'number' &&
    !Array.isArray(rawProfile.solvedChallengeIds) &&
    !Array.isArray(rawProfile.completedLessonIds)
  ) {
    throw new Error('Backup file does not contain valid QueryCraft progress data.');
  }

  const profile = normalizeProfile(rawProfile);
  saveProfile(profile);

  const existingScenarios = readJson<CustomScenario[]>(CACHED_SCENARIOS_KEY) ?? [];
  const importedScenarios = Array.isArray(record.customScenarios)
    ? (record.customScenarios as CustomScenario[]).filter(
        (s) => s && typeof s.id === 'string' && typeof s.title === 'string'
      )
    : existingScenarios;
  writeJson(CACHED_SCENARIOS_KEY, importedScenarios);

  return { profile, customScenarios: importedScenarios };
}
