// The five Delta Build Cup MCP tools: zod-validated inputs, pure handlers.
//
// Every handler returns plain JSON-serialisable data whose facts each carry
// `status` ('confirmed' | 'unconfirmed') and `source_url`, so the model can
// caveat anything the official site has not confirmed. All tools are
// read-only and therefore naturally idempotent; the MCP server additionally
// accepts (and ignores for dedupe purposes, since nothing is written) the
// AI Connect idempotency key in `_meta['app.tensorpass/idempotencyKey']`.
//
// This module is shared by the MCP server (mcp-server/server.ts) and the
// tests. It has no I/O and no secrets.

import { z } from 'zod';
import { DATA_EXTRACTED_AT, OFFICIAL_SITE_URL, deltaData, factsOf } from './deltaData.js';
import type { Fact } from './deltaData.js';

const meta = {
  source: OFFICIAL_SITE_URL,
  data_extracted_at: DATA_EXTRACTED_AT,
  note:
    "Facts with status 'unconfirmed' are hedged by the official site itself " +
    '(proposed / pending / coming soon) or not published yet — always caveat them.',
} as const;

// ---------------------------------------------------------------------------
// get_event_details
// ---------------------------------------------------------------------------

export const getEventDetailsInput = z.strictObject({
  topic: z
    .enum(['all', 'overview', 'organizer', 'finale', 'partnerships', 'status'])
    .optional()
    .describe(
      'Narrow the answer: overview (name/tagline/description/scale), organizer, ' +
        'finale (Grand Finale format/location/programme), partnerships, or status ' +
        '(dates/registration/MLH/prizes/contact — mostly unconfirmed). Default: all.',
    ),
});
export type GetEventDetailsInput = z.infer<typeof getEventDetailsInput>;

const TOPIC_MATCHERS: Record<Exclude<GetEventDetailsInput['topic'], undefined | 'all'>, RegExp> = {
  overview: /name|tagline|slogan|description|positioning|target participants|shortlisted|finalist teams|open to everyone|principles/i,
  organizer: /organizer/i,
  finale: /grand finale/i,
  partnerships: /partnership/i,
  status: /date window|registration|mlh|^prizes:|^contact/i,
};

export function getEventDetails(input: GetEventDetailsInput = {}) {
  const all = factsOf('event_details');
  const topic = input.topic ?? 'all';
  const facts =
    topic === 'all' ? all : all.filter((f) => TOPIC_MATCHERS[topic].test(f.fact));
  return { tool: 'get_event_details', topic, meta, facts };
}

// ---------------------------------------------------------------------------
// check_eligibility
// ---------------------------------------------------------------------------

export const PARTICIPANT_TYPES = [
  'student',
  'developer',
  'graduate',
  'technology_professional',
  'startup_founder',
  'independent_builder',
  'other',
] as const;

export const checkEligibilityInput = z.strictObject({
  participantType: z
    .enum(PARTICIPANT_TYPES)
    .describe('Which group the participant belongs to. Use "other" if none fits.'),
  teamSize: z
    .number()
    .int()
    .min(1)
    .max(100)
    .describe('Total people entering together, including the participant. 1 = individual entry.'),
  projectStage: z
    .enum(['existing', 'prototype', 'new_idea', 'none'])
    .describe('What they would enter with. "none" = no project or idea yet.'),
  usesAwsInitially: z
    .boolean()
    .optional()
    .describe('Whether their project already uses AWS. Not required — any stack is welcome initially.'),
});
export type CheckEligibilityInput = z.infer<typeof checkEligibilityInput>;

export type EligibilityVerdict = 'eligible' | 'not_eligible_as_described' | 'needs_confirmation';

export function checkEligibility(input: CheckEligibilityInput) {
  const reasons: string[] = [];
  const caveats: string[] = [];
  let verdict: EligibilityVerdict = 'eligible';

  // Team size: the one hard numeric rule on the site (individual or ≤ 4).
  if (input.teamSize > 4) {
    verdict = 'not_eligible_as_described';
    reasons.push(
      `Team of ${input.teamSize} exceeds the maximum: enter individually or in a team of up to four. ` +
        'Split into teams of four or fewer, or enter individually.',
    );
  } else {
    reasons.push(
      input.teamSize === 1
        ? 'Individual entry is allowed.'
        : `Team of ${input.teamSize} is within the maximum of four.`,
    );
  }

  // Participant type: listed groups are confirmed; "anyone … is welcome"
  // covers everyone else, but we flag it so the model phrases it honestly.
  if (input.participantType === 'other') {
    reasons.push(
      'Not one of the groups the site lists by name (students, developers, graduates, technology ' +
        'professionals, startup founders, independent builders), but the site also says anyone with ' +
        'a technology project or idea is welcome, from students to experienced professionals.',
    );
    if (verdict === 'eligible') verdict = 'needs_confirmation';
  } else {
    reasons.push(`"${input.participantType.replace(/_/g, ' ')}" is one of the eligible groups the site lists.`);
  }

  // Project stage: existing / prototype / new idea all welcome; none is not
  // an entry yet.
  if (input.projectStage === 'none') {
    if (verdict === 'eligible') verdict = 'needs_confirmation';
    reasons.push(
      'No project or idea yet: the competition starts from your project — bring an existing ' +
        'project, a prototype, or a new idea. Come back with at least an idea.',
    );
  } else {
    reasons.push(
      input.projectStage === 'existing'
        ? 'Existing projects are welcome — no need to start from a blank slate.'
        : input.projectStage === 'prototype'
          ? 'Prototypes are welcome.'
          : 'New ideas are welcome.',
    );
  }

  if (input.usesAwsInitially === false) {
    reasons.push(
      'Not using AWS initially is fine: any technology stack is welcome in the initial stages. ' +
        'Only the five finalists design an AWS architecture, with no requirement to rebuild or deploy on AWS.',
    );
  } else if (input.usesAwsInitially === true) {
    reasons.push('Already on AWS is fine, but not required in the initial stages.');
  }

  caveats.push(
    'Registration is not open yet ("Coming Soon" on the official site) — eligibility here means ' +
      '"fits the published rules", not "can register today".',
    'Age, nationality/residency, entry fee, and language requirements are not published yet.',
  );

  return {
    tool: 'check_eligibility',
    meta,
    input,
    verdict,
    reasons,
    caveats,
    facts: factsOf('eligibility'),
  };
}

// ---------------------------------------------------------------------------
// get_competition_rules
// ---------------------------------------------------------------------------

export const getCompetitionRulesInput = z.strictObject({
  stage: z
    .number()
    .int()
    .min(1)
    .max(5)
    .optional()
    .describe(
      'Limit to one stage: 1 Video Showcase, 2 Community Voting, 3 Project Evaluation, ' +
        '4 AWS Architecture Challenge, 5 Grand Finale. Omit for all rules.',
    ),
});
export type GetCompetitionRulesInput = z.infer<typeof getCompetitionRulesInput>;

export function getCompetitionRules(input: GetCompetitionRulesInput = {}) {
  const all = factsOf('competition_rules');
  const facts =
    input.stage === undefined
      ? all
      : all.filter(
          (f) =>
            f.fact.startsWith(`Stage ${input.stage} `) ||
            (input.stage === 3 && f.fact.startsWith('Finalist selection weighting')) ||
            (input.stage === 4 && f.fact.startsWith('No requirement to rebuild')),
        );
  return { tool: 'get_competition_rules', stage: input.stage ?? null, meta, facts };
}

// ---------------------------------------------------------------------------
// get_timeline
// ---------------------------------------------------------------------------

export const getTimelineInput = z.strictObject({
  includeUnconfirmed: z
    .boolean()
    .optional()
    .describe('Include announced-but-not-final dates (default true). Set false for confirmed facts only.'),
});
export type GetTimelineInput = z.infer<typeof getTimelineInput>;

export function getTimeline(input: GetTimelineInput = {}) {
  const includeUnconfirmed = input.includeUnconfirmed ?? true;
  const facts = factsOf('timeline').filter((f) => includeUnconfirmed || f.status === 'confirmed');
  return {
    tool: 'get_timeline',
    meta,
    warning:
      'The site displays "15 March – 3 April 2027" under "Coming Soon" and says registration ' +
      'details and the official competition schedule will be announced soon. The window is ' +
      'not final — never present it, or any per-stage date, as confirmed.',
    facts,
  };
}

// ---------------------------------------------------------------------------
// get_faq
// ---------------------------------------------------------------------------

export const getFaqInput = z.strictObject({
  query: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .optional()
    .describe('Keywords to match against the official FAQ questions, e.g. "registration" or "team". Omit for the full FAQ.'),
});
export type GetFaqInput = z.infer<typeof getFaqInput>;

export function getFaq(input: GetFaqInput = {}) {
  const all = factsOf('faq');
  let facts: Fact[] = all;
  if (input.query !== undefined) {
    const words = input.query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    const matched = all.filter((f) => words.some((w) => f.fact.toLowerCase().includes(w)));
    // No match: return the whole FAQ rather than nothing, and say so.
    facts = matched.length > 0 ? matched : all;
    return {
      tool: 'get_faq',
      query: input.query,
      matched: matched.length,
      meta,
      facts,
    };
  }
  return { tool: 'get_faq', query: null, matched: all.length, meta, facts };
}

// ---------------------------------------------------------------------------
// Registry (single place the MCP server and tests enumerate the tools)
// ---------------------------------------------------------------------------

export const TOOL_NAMES = [
  'get_event_details',
  'check_eligibility',
  'get_competition_rules',
  'get_timeline',
  'get_faq',
] as const;
export type ToolName = (typeof TOOL_NAMES)[number];

export const toolSchemas = {
  get_event_details: getEventDetailsInput,
  check_eligibility: checkEligibilityInput,
  get_competition_rules: getCompetitionRulesInput,
  get_timeline: getTimelineInput,
  get_faq: getFaqInput,
} as const;

export const toolHandlers = {
  get_event_details: getEventDetails,
  check_eligibility: checkEligibility,
  get_competition_rules: getCompetitionRules,
  get_timeline: getTimeline,
  get_faq: getFaq,
} as const;

export const toolDescriptions: Record<ToolName, string> = {
  get_event_details:
    'Verified facts about DELTA BUILD CUP (name, tagline, organizer AWS User Group Damanhour, scale, ' +
    'Grand Finale, partnerships sought, and the unconfirmed status of dates/venue/registration/MLH/' +
    'prizes). Each fact has status confirmed|unconfirmed and source_url. Call this before answering ' +
    'general questions about the event.',
  check_eligibility:
    'Check whether a described participant fits the published eligibility rules (listed groups, team ' +
    'of up to four, existing project/prototype/new idea welcome, any stack initially). Returns a ' +
    'verdict with reasons and caveats (registration is not open yet).',
  get_competition_rules:
    'The five competition stages and rules: 2-minute video showcase, community voting (top 10 ' +
    'advance), project evaluation (80% expert jury / 20% community voting picks 5 finalists), AWS ' +
    'architecture challenge for finalists (no rebuild/deploy required), in-person Grand Finale.',
  get_timeline:
    'Announced dates and schedule status. The 15 March – 3 April 2027 window is displayed as ' +
    '"Coming Soon" and is NOT final; registration and per-stage dates are not published. Always caveat.',
  get_faq:
    'The official FAQ from deltabuildcup.pages.dev (who can participate, existing projects, AWS ' +
    'requirement, individual entry, finalist selection, registration, finale location), optionally ' +
    'filtered by keywords.',
};

/** Unknowns the assistant must never invent answers for (from verified data). */
export const UNKNOWNS: readonly string[] = deltaData.meta.unknowns;
