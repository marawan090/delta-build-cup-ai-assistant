import { describe, expect, it } from 'vitest';
import { SYSTEM_PROMPT } from './systemPrompt.js';

describe('system prompt grounding', () => {
  it('names all five MCP tools', () => {
    for (const tool of [
      'get_event_details',
      'check_eligibility',
      'get_competition_rules',
      'get_timeline',
      'get_faq',
    ]) {
      expect(SYSTEM_PROMPT).toContain(tool);
    }
  });

  it('carries every hard caveat', () => {
    expect(SYSTEM_PROMPT).toMatch(/never present that window/i);
    expect(SYSTEM_PROMPT).toMatch(/PROPOSED Grand Finale location/);
    expect(SYSTEM_PROMPT).toMatch(/Registration is NOT open/);
    expect(SYSTEM_PROMPT).toMatch(/never claim MLH affiliation/i);
    expect(SYSTEM_PROMPT).toMatch(/target, not a cap/);
    expect(SYSTEM_PROMPT).toMatch(/do not claim they are online/);
    expect(SYSTEM_PROMPT).toMatch(/similarly named events/);
  });

  it('embeds verified facts with status flags and sources', () => {
    expect(SYSTEM_PROMPT).toContain('[confirmed]');
    expect(SYSTEM_PROMPT).toContain('[unconfirmed]');
    expect(SYSTEM_PROMPT).toContain('AWS User Group Damanhour');
    expect(SYSTEM_PROMPT).toContain('https://deltabuildcup.pages.dev');
  });

  it('does not assert MLH approval or a confirmed venue anywhere', () => {
    expect(SYSTEM_PROMPT).not.toMatch(/MLH (approved|partner|member event(?! application))/i);
    expect(SYSTEM_PROMPT).not.toMatch(/finale (will be|takes place) in Alexandria(?!.*proposed)/i);
  });
});
