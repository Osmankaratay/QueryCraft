import { CHALLENGES } from './curriculum';
import { LESSONS } from './lessons';
import { SQL_CHEAT_SHEET_ITEMS } from './cheatSheet';
import { CURRICULUM_UNITS } from './units';
import type { DatasetId, SkillTier } from '../types';

export interface StudyPlanModule {
  id: string;
  order: number;
  unitId: string;
  tier: SkillTier;
  lessonId: string;
  challengeIds: string[];
  ticketIds: string[];
  cheatSheetIds: string[];
  recommendedDatasetId: DatasetId;
  focusEn: string;
  focusTr: string;
}

const MODULE_FOCUS_META: Record<string, { focusEn: string; focusTr: string }> = {
  l01: {
    focusEn: 'FROM clause, table grain & logical SQL execution order.',
    focusTr: 'FROM ifadesi, satır tanecikliliği ve mantıksal SQL yürütme sırası.',
  },
  l02: {
    focusEn: 'Explicit SELECT projections, inline arithmetic & clean AS aliases.',
    focusTr: 'Açık SELECT projeksiyonları, satır içi aritmetik ve AS takma adları.',
  },
  l03: {
    focusEn: 'Tuple deduplication with SELECT DISTINCT & cardinality discipline.',
    focusTr: 'SELECT DISTINCT ile satır tekilleştirme ve kardinalite disiplini.',
  },
  l04: {
    focusEn: 'WHERE row filtering, equality/inequality (<>) & ISO date predicates.',
    focusTr: 'WHERE satır filtreleme, eşitlik/eşitsizlik (<>) ve ISO tarih koşulları.',
  },
  l05: {
    focusEn: 'Deterministic ORDER BY sorting, PK tie-breakers & LIMIT pagination.',
    focusTr: 'Deterministik ORDER BY sıralaması, PK eşitlik bozma ve LIMIT sayfalama.',
  },
  l06: {
    focusEn: 'Boolean precedence (NOT → AND → OR) & safe parentheses grouping.',
    focusTr: 'Mantıksal öncelik (NOT → AND → OR) ve güvenli parantez gruplama.',
  },
  l07: {
    focusEn: 'IN membership lists, inclusive BETWEEN bounds & NOT IN NULL traps.',
    focusTr: 'IN küme üyeliği, kapsayıcı BETWEEN aralıkları ve NOT IN NULL tuzakları.',
  },
  l08: {
    focusEn: 'LIKE wildcards (% and _) & index-friendly prefix patterns.',
    focusTr: 'LIKE joker desenleri (% ve _) ve indeks dostu önek aramaları.',
  },
  l09: {
    focusEn: 'IS NULL / IS NOT NULL & SQL Three-Valued Logic (UNKNOWN).',
    focusTr: 'IS NULL / IS NOT NULL ve SQL Üç Değerli Mantığı (UNKNOWN).',
  },
  l10: {
    focusEn: 'COALESCE fallbacks & zero-division protection via NULLIF.',
    focusTr: 'COALESCE varsayılanları ve NULLIF ile sıfıra bölme koruması.',
  },
  l11: {
    focusEn: 'String cleanup: || concatenation, UPPER, LOWER, TRIM & 1-based SUBSTR.',
    focusTr: 'Metin düzenleme: || birleştirme, UPPER, LOWER, TRIM ve 1-tabanlı SUBSTR.',
  },
  l12: {
    focusEn: 'Explicit CAST(... AS REAL), float promotion (100.0 *), ROUND & ABS.',
    focusTr: 'Açık CAST(... AS REAL), ondalıklı çarpım (100.0 *), ROUND ve ABS.',
  },
  l13: {
    focusEn: 'COUNT(*), COUNT(col) & COUNT(DISTINCT col) precision on outer joins.',
    focusTr: 'Dış birleştirmelerde COUNT(*), COUNT(col) ve COUNT(DISTINCT col) hassasiyeti.',
  },
  l14: {
    focusEn: 'SUM, AVG, MIN & MAX null-skipping semantics & precision rounding.',
    focusTr: 'SUM, AVG, MIN ve MAX NULL atlama kuralları ve hassas KPI yuvarlama.',
  },
  l15: {
    focusEn: 'GROUP BY output grain discipline & PK-safe multi-column buckets.',
    focusTr: 'GROUP BY çıktı tanecikliliği disiplini ve PK korumalı çoklu gruplama.',
  },
  l16: {
    focusEn: 'WHERE (pre-group rows) vs HAVING (post-group aggregate thresholds).',
    focusTr: 'WHERE (gruplama öncesi satır) vs HAVING (gruplama sonrası küme filtresi).',
  },
  l17: {
    focusEn: 'Searched CASE WHEN classification & single-pass SUM(CASE WHEN) pivots.',
    focusTr: 'CASE WHEN sınıflandırma ve tek taramalı SUM(CASE WHEN) KPI pivotları.',
  },
  l18: {
    focusEn: 'STRFTIME cohorts, JULIANDAY elapsed math & half-open SARGable date windows.',
    focusTr: 'STRFTIME kohortları, JULIANDAY fark hesabı ve yarı-açık SARGable tarih aralıkları.',
  },
  l19: {
    focusEn: 'INNER JOIN mechanics, FK paths & preventing 1:N fan-out inflation.',
    focusTr: 'INNER JOIN mekaniği, FK yolları ve 1:N satır çoğalması (fan-out) önleme.',
  },
  l20: {
    focusEn: 'LEFT JOIN preservation, ON-vs-WHERE traps & COALESCE totals.',
    focusTr: 'LEFT JOIN koruma, ON-vs-WHERE tuzağı ve COALESCE sıfır toplamları.',
  },
  l21: {
    focusEn: 'Anti-join exclusion patterns via LEFT JOIN ... WHERE right.pk IS NULL.',
    focusTr: 'LEFT JOIN ... WHERE right.pk IS NULL ile anti-join dışlama kalıpları.',
  },
  l22: {
    focusEn: 'Multi-hop schema traversal & hierarchical self-joins (a.id < b.id).',
    focusTr: 'Çok adımlı şema geçişi ve hiyerarşik öz-birleştirmeler (a.id < b.id).',
  },
  l23: {
    focusEn: 'Vertical stacking with UNION vs fast non-dedup UNION ALL.',
    focusTr: 'UNION vs hızlı tekilleştirmesiz UNION ALL ile dikey sonuç birleştirme.',
  },
  l24: {
    focusEn: 'Relational set algebra: INTERSECT overlaps & EXCEPT differences.',
    focusTr: 'İlişkisel küme cebiri: INTERSECT kesişimler ve EXCEPT küme farkları.',
  },
  l25: {
    focusEn: 'Scalar benchmarks & IN subqueries without NOT IN NULL pitfalls.',
    focusTr: 'Skaler kıyas alt sorguları ve NOT IN NULL tuzağı olmayan IN listeleri.',
  },
  l26: {
    focusEn: 'Correlated subqueries comparing rows against own dynamic group thresholds.',
    focusTr: 'Satırları kendi dinamik grup eşikleriyle kıyaslayan ilişkili alt sorgular.',
  },
  l27: {
    focusEn: 'Short-circuiting EXISTS semi-joins & NULL-safe NOT EXISTS anti-joins.',
    focusTr: 'Kısa devreli EXISTS yarı-birleştirmeleri ve NULL güvenli NOT EXISTS.',
  },
  l28: {
    focusEn: 'Modular top-to-bottom WITH CTE pipelines & pre-aggregation before joins.',
    focusTr: 'Modüler WITH CTE boru hatları ve birleştirme öncesi ön-kümeleme.',
  },
  l29: {
    focusEn: 'Non-collapsing OVER() & PARTITION BY window analytics.',
    focusTr: 'Satırları çökertmeyen OVER() ve PARTITION BY pencere analitiği.',
  },
  l30: {
    focusEn: 'ROW_NUMBER, RANK & DENSE_RANK Top-N-per-group & deduplication.',
    focusTr: 'ROW_NUMBER, RANK ve DENSE_RANK ile grup başına İlk-N ve tekilleştirme.',
  },
  l31: {
    focusEn: 'LAG & LEAD sequential time-series offsets, deltas & gaps.',
    focusTr: 'LAG ve LEAD ardışık zaman serisi kaydırmaları, dönem farkları ve boşluklar.',
  },
  l32: {
    focusEn: 'Deterministic cumulative sums & rolling averages with ROWS BETWEEN.',
    focusTr: 'ROWS BETWEEN ile deterministik kümülatif toplamlar ve hareketli ortalamalar.',
  },
  l33: {
    focusEn: 'Composite B-Tree indexes (Equality-First), covering indexes & EXPLAIN plans.',
    focusTr: 'Bileşik B-Tree indeksler (Önce Eşitlik), kapsayıcı indeksler ve EXPLAIN planları.',
  },
  l34: {
    focusEn: 'Table constraints, schema invariants & cross-dialect SQL portability.',
    focusTr: 'Tablo kısıtlamaları, şema değişmezleri ve SQL lehçeleri arası taşınabilirlik.',
  },
  l35: {
    focusEn: 'Multi-CTE fan-out isolation & WITH RECURSIVE hierarchical/series queries.',
    focusTr: 'Çoklu CTE satır çoğalması izolasyonu ve WITH RECURSIVE hiyerarşi/seri sorguları.',
  },
  l36: {
    focusEn: 'Transactional TEMP staging, scoped DML mutations & ON CONFLICT upserts.',
    focusTr: 'İşlemsel TEMP staging, kapsamlı DML işlemleri ve ON CONFLICT upsert’ler.',
  },
};

export const STUDY_PLAN_MODULES: StudyPlanModule[] = LESSONS.map((lesson, idx) => {
  const cheatSheetIds = SQL_CHEAT_SHEET_ITEMS.filter(
    (item) => item.lessonId === lesson.id
  ).map((item) => item.id);
  const meta = MODULE_FOCUS_META[lesson.id] ?? {
    focusEn: lesson.summary,
    focusTr: lesson.summary,
  };
  return {
    id: `m${String(idx + 1).padStart(2, '0')}`,
    order: lesson.number,
    unitId: lesson.unitId ?? CURRICULUM_UNITS[0].id,
    tier: lesson.tier,
    lessonId: lesson.id,
    challengeIds: lesson.relatedChallengeIds,
    ticketIds: lesson.relatedTicketIds ?? [],
    cheatSheetIds,
    recommendedDatasetId: lesson.walkthroughDatasetId ?? 'ecommerce',
    focusEn: meta.focusEn,
    focusTr: meta.focusTr,
  };
});

export function getCanonicalLessonIdForChallenge(
  challengeId: string,
  fallbackTier?: SkillTier
): string {
  const directMatch = LESSONS.find((l) =>
    l.relatedChallengeIds.includes(challengeId)
  );
  if (directMatch) return directMatch.id;
  if (fallbackTier) {
    const tierMatch = LESSONS.find((l) => l.tier === fallbackTier);
    if (tierMatch) return tierMatch.id;
  }
  return LESSONS[0].id;
}

export function getModuleForLesson(lessonId: string): StudyPlanModule {
  return (
    STUDY_PLAN_MODULES.find((m) => m.lessonId === lessonId) ??
    STUDY_PLAN_MODULES[0]
  );
}

export function getModuleForChallenge(challengeId: string): StudyPlanModule | null {
  return (
    STUDY_PLAN_MODULES.find((m) => m.challengeIds.includes(challengeId)) ?? null
  );
}

export interface ModuleProgressSummary {
  module: StudyPlanModule;
  lessonCompleted: boolean;
  solvedChallengeIds: string[];
  remainingChallengeIds: string[];
  totalMilestones: number;
  completedMilestones: number;
  isComplete: boolean;
  status: 'completed' | 'in_progress' | 'upcoming';
}

export type NextUpAction =
  | {
      kind: 'lesson';
      module: StudyPlanModule;
      lessonId: string;
      milestoneIndex: number;
      totalMilestones: number;
    }
  | {
      kind: 'challenge';
      module: StudyPlanModule;
      lessonId: string;
      challengeId: string;
      milestoneIndex: number;
      totalMilestones: number;
    }
  | {
      kind: 'complete';
      module: StudyPlanModule;
      lessonId: string;
      milestoneIndex: number;
      totalMilestones: number;
    };

export interface StudyPlanProgressSnapshot {
  totalMilestones: number;
  completedMilestones: number;
  completedLessonsCount: number;
  solvedChallengesCount: number;
  percentComplete: number;
  modules: ModuleProgressSummary[];
  nextUp: NextUpAction;
}

export function computeStudyPlanProgress(
  completedLessonIds: string[],
  solvedChallengeIds: string[]
): StudyPlanProgressSnapshot {
  const validLessonSet = new Set(LESSONS.map((l) => l.id));
  const validChallengeSet = new Set(CHALLENGES.map((c) => c.id));

  const completedLessonSet = new Set(
    completedLessonIds.filter((id) => validLessonSet.has(id))
  );
  const solvedChallengeSet = new Set(
    solvedChallengeIds.filter((id) => validChallengeSet.has(id))
  );

  // Deduplicate challenges that may be linked across multiple construct lessons so percentComplete reaches 100% cleanly
  const totalMilestones = LESSONS.length + validChallengeSet.size;
  const completedMilestones =
    completedLessonSet.size + solvedChallengeSet.size;
  const percentComplete =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  let foundNextModule = false;
  let nextUp: NextUpAction | null = null;

  const modules: ModuleProgressSummary[] = STUDY_PLAN_MODULES.map((mod) => {
    const lessonCompleted = completedLessonSet.has(mod.lessonId);
    const solvedInMod = mod.challengeIds.filter((cid) =>
      solvedChallengeSet.has(cid)
    );
    const remainingInMod = mod.challengeIds.filter(
      (cid) => !solvedChallengeSet.has(cid)
    );
    const modTotal = 1 + mod.challengeIds.length;
    const modDone = (lessonCompleted ? 1 : 0) + solvedInMod.length;
    const isComplete = modDone === modTotal;

    let status: 'completed' | 'in_progress' | 'upcoming' = 'upcoming';
    if (isComplete) {
      status = 'completed';
    } else if (!foundNextModule) {
      status = 'in_progress';
      foundNextModule = true;

      if (!lessonCompleted) {
        nextUp = {
          kind: 'lesson',
          module: mod,
          lessonId: mod.lessonId,
          milestoneIndex: completedMilestones + 1,
          totalMilestones,
        };
      } else {
        const nextChallengeId = remainingInMod[0];
        nextUp = {
          kind: 'challenge',
          module: mod,
          lessonId: mod.lessonId,
          challengeId: nextChallengeId,
          milestoneIndex: completedMilestones + 1,
          totalMilestones,
        };
      }
    } else if (modDone > 0) {
      status = 'in_progress';
    }

    return {
      module: mod,
      lessonCompleted,
      solvedChallengeIds: solvedInMod,
      remainingChallengeIds: remainingInMod,
      totalMilestones: modTotal,
      completedMilestones: modDone,
      isComplete,
      status,
    };
  });

  if (!nextUp) {
    const lastModule = STUDY_PLAN_MODULES[STUDY_PLAN_MODULES.length - 1];
    nextUp = {
      kind: 'complete',
      module: lastModule,
      lessonId: lastModule.lessonId,
      milestoneIndex: totalMilestones,
      totalMilestones,
    };
  }

  return {
    totalMilestones,
    completedMilestones,
    completedLessonsCount: completedLessonSet.size,
    solvedChallengesCount: solvedChallengeSet.size,
    percentComplete,
    modules,
    nextUp,
  };
}
