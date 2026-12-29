import { describe, expect, it } from 'vitest';
import {
  TOOL_NAMES,
  checkEligibility,
  checkEligibilityInput,
  getCompetitionRules,
  getCompetitionRulesInput,
  getEventDetails,
  getEventDetailsInput,
  getFaq,
  getFaqInput,
  getTimeline,
  getTimelineInput,
} from './toolHandlers.js';

describe('tool registry', () => {
  it('exposes exactly the five required tools', () => {
    expect([...TOOL_NAMES]).toEqual([
      'get_event_details',
      'check_eligibility',
      'get_competition_rules',
      'get_timeline',
      'get_faq',
    ]);
  });
});

describe('get_event_details', () => {
  it('returns all facts with status and source_url', () => {
    const result = getEventDetails();
    expect(result.facts.length).toBeGreaterThan(15);
    for (const fact of result.facts) {
      expect(['confirmed', 'unconfirmed']).toContain(fact.status);
      expect(fact.source_url).toBe('https://deltabuildcup.pages.dev');
    }
    const organizer = result.facts.find((f) => f.fact.includes('Organizer'));
    expect(organizer?.fact).toContain('AWS User Group Damanhour');
    expect(organizer?.status).toBe('confirmed');
  });

  it('marks dates, venue, registration and MLH as unconfirmed', () => {
    const { facts } = getEventDetails({ topic: 'status' });
    const joined = facts.map((f) => f.fact).join(' ');
    expect(joined).toMatch(/15 March/);
    expect(joined).toMatch(/MLH/);
    for (const fact of facts) expect(fact.status).toBe('unconfirmed');
    const finale = getEventDetails({ topic: 'finale' });
    const venue = finale.facts.find((f) => f.fact.includes('Alexandria'));
    expect(venue?.status).toBe('unconfirmed');
    expect(venue?.fact).toMatch(/proposed/i);
  });

  it('rejects invalid input', () => {
    expect(getEventDetailsInput.safeParse({ topic: 'prizes' }).success).toBe(false);
    expect(getEventDetailsInput.safeParse({ topic: 'all', extra: 1 }).success).toBe(false);
  });
});

describe('check_eligibility', () => {
  it('accepts a student team of three with a prototype', () => {
    const result = checkEligibility({
      participantType: 'student',
      teamSize: 3,
      projectStage: 'prototype',
    });
    expect(result.verdict).toBe('eligible');
    expect(result.caveats.join(' ')).toMatch(/registration is not open/i);
  });

  it('accepts individual entry with an existing non-AWS project', () => {
    const result = checkEligibility({
      participantType: 'independent_builder',
      teamSize: 1,
      projectStage: 'existing',
      usesAwsInitially: false,
    });
    expect(result.verdict).toBe('eligible');
    expect(result.reasons.join(' ')).toMatch(/any technology stack/i);
  });

  it('rejects a team larger than four', () => {
    const result = checkEligibility({
      participantType: 'developer',
      teamSize: 5,
      projectStage: 'existing',
    });
    expect(result.verdict).toBe('not_eligible_as_described');
    expect(result.reasons.join(' ')).toMatch(/up to four/);
  });

  it('flags "other" participant type and no project as needs_confirmation', () => {
    expect(
      checkEligibility({ participantType: 'other', teamSize: 2, projectStage: 'new_idea' }).verdict,
    ).toBe('needs_confirmation');
    expect(
      checkEligibility({ participantType: 'graduate', teamSize: 2, projectStage: 'none' }).verdict,
    ).toBe('needs_confirmation');
  });

  it('rejects invalid input at the schema boundary', () => {
    const base = { participantType: 'student', teamSize: 2, projectStage: 'prototype' };
    expect(checkEligibilityInput.safeParse({ ...base, teamSize: 0 }).success).toBe(false);
    expect(checkEligibilityInput.safeParse({ ...base, teamSize: 2.5 }).success).toBe(false);
    expect(checkEligibilityInput.safeParse({ ...base, teamSize: 'three' }).success).toBe(false);
    expect(checkEligibilityInput.safeParse({ ...base, participantType: 'alien' }).success).toBe(false);
    expect(checkEligibilityInput.safeParse({ teamSize: 2 }).success).toBe(false);
    expect(checkEligibilityInput.safeParse({ ...base, teamSize: 10_000 }).success).toBe(false);
  });
});

describe('get_competition_rules', () => {
  it('returns all five stages with the 80/20 weighting', () => {
    const { facts } = getCompetitionRules();
    const joined = facts.map((f) => f.fact).join(' ');
    for (const stage of ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5']) {
      expect(joined).toContain(stage);
    }
    expect(joined).toMatch(/80% Expert Jury/);
    expect(joined).toMatch(/two minutes/);
  });

  it('filters by stage, including related weighting/no-rebuild facts', () => {
    const stage3 = getCompetitionRules({ stage: 3 });
    expect(stage3.facts.some((f) => f.fact.includes('80%'))).toBe(true);
    expect(stage3.facts.every((f) => !f.fact.startsWith('Stage 1'))).toBe(true);
    const stage4 = getCompetitionRules({ stage: 4 });
    expect(stage4.facts.some((f) => f.fact.includes('No requirement to rebuild'))).toBe(true);
  });

  it('rejects out-of-range stages', () => {
    expect(getCompetitionRulesInput.safeParse({ stage: 6 }).success).toBe(false);
    expect(getCompetitionRulesInput.safeParse({ stage: 0 }).success).toBe(false);
  });
});

describe('get_timeline', () => {
  it('warns that the announced window is not final', () => {
    const result = getTimeline();
    expect(result.warning).toMatch(/not final/i);
    const window = result.facts.find((f) => f.fact.includes('15 March'));
    expect(window?.status).toBe('unconfirmed');
  });

  it('can return confirmed facts only', () => {
    const result = getTimeline({ includeUnconfirmed: false });
    expect(result.facts.length).toBeGreaterThan(0);
    expect(result.facts.every((f) => f.status === 'confirmed')).toBe(true);
  });

  it('rejects invalid input', () => {
    expect(getTimelineInput.safeParse({ includeUnconfirmed: 'yes' }).success).toBe(false);
  });
});

describe('get_faq', () => {
  it('returns the full official FAQ', () => {
    const result = getFaq();
    expect(result.facts).toHaveLength(7);
    expect(result.facts.some((f) => f.fact.includes('Who can participate'))).toBe(true);
  });

  it('filters by keyword and keeps unconfirmed status on registration/venue', () => {
    const registration = getFaq({ query: 'registration' });
    expect(registration.matched).toBeGreaterThanOrEqual(1);
    expect(registration.facts[0]?.status).toBe('unconfirmed');
    const venue = getFaq({ query: 'finale location' });
    expect(venue.facts.some((f) => f.fact.includes('Alexandria'))).toBe(true);
  });

  it('falls back to the full FAQ when nothing matches', () => {
    const result = getFaq({ query: 'zzzzqqqq' });
    expect(result.matched).toBe(0);
    expect(result.facts).toHaveLength(7);
  });

  it('rejects oversized or empty queries', () => {
    expect(getFaqInput.safeParse({ query: 'x'.repeat(201) }).success).toBe(false);
    expect(getFaqInput.safeParse({ query: '' }).success).toBe(false);
  });
});
