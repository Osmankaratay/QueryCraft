import type { Locale } from '../../i18n/types';
import type { Challenge, SqlTicket } from '../../types';
import { ECOMMERCE_TICKETS } from './ecommerceTickets';
import { FINTECH_TICKETS } from './fintechTickets';
import { HEALTHCARE_TICKETS } from './healthcareTickets';
import { LOGISTICS_TICKETS } from './logisticsTickets';
import { MEDIA_TICKETS } from './mediaTickets';
import { SAAS_TICKETS } from './saasTickets';

export const SQL_TICKETS: SqlTicket[] = [
  ...ECOMMERCE_TICKETS,
  ...HEALTHCARE_TICKETS,
  ...SAAS_TICKETS,
  ...LOGISTICS_TICKETS,
  ...FINTECH_TICKETS,
  ...MEDIA_TICKETS,
].sort((a, b) => a.number - b.number);

export const TICKETS_BY_ID: Record<string, SqlTicket> = Object.fromEntries(
  SQL_TICKETS.map((t) => [t.id, t])
);

const TIER_TR: Record<number, string> = {
  1: 'Temeller',
  2: 'Kümeleme ve Mantık',
  3: 'Çoklu Tablo Birleştirme',
  4: 'Alt Sorgular ve CTE',
  5: 'Pencere ve Optimizasyon',
};

export function getLocalizedTicket(ticket: SqlTicket, locale: Locale): SqlTicket {
  if (locale !== 'tr') return ticket;
  return {
    ...ticket,
    title: ticket.titleTr,
    requesterTeam: ticket.requesterTeamTr,
    tierLabel: TIER_TR[ticket.tier] ?? ticket.tierLabel,
    topic: ticket.topicTr,
    businessBrief: ticket.businessBriefTr,
    prompt: ticket.promptTr,
    acceptanceCriteria: ticket.acceptanceCriteriaTr,
    tutorGuide: {
      ...ticket.tutorGuide,
      conceptSummary: ticket.tutorGuide.conceptSummaryTr,
      whyItMatters: ticket.tutorGuide.whyItMattersTr,
      clauseBreakdown: ticket.tutorGuide.clauseBreakdownTr,
      commonPitfalls: ticket.tutorGuide.commonPitfallsTr,
    },
    hints: ticket.hintsTr,
  };
}

export function ticketToChallengeView(ticket: SqlTicket, locale: Locale): Challenge {
  const loc = getLocalizedTicket(ticket, locale);
  return {
    id: loc.id,
    number: loc.number,
    title: loc.title,
    tier: loc.tier,
    rank: loc.rank,
    tierLabel: loc.tierLabel,
    topic: loc.topic,
    datasetId: loc.datasetId,
    xp: loc.xp,
    estimatedMinutes: loc.estimatedMinutes,
    realWorldContext: loc.businessBrief,
    prompt: loc.prompt,
    expectedColumns: loc.expectedColumns,
    requiresOrder: loc.requiresOrder,
    starterSql: loc.starterSql,
    solutionSql: loc.solutionSql,
    tutorGuide: {
      conceptSummary: loc.tutorGuide.conceptSummary,
      whyItMatters: loc.tutorGuide.whyItMatters,
      clauseBreakdown: loc.tutorGuide.clauseBreakdown,
      commonPitfalls: loc.tutorGuide.commonPitfalls,
    },
    hints: loc.hints,
  };
}
