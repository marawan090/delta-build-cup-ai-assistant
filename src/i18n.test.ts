import { describe, expect, it } from 'vitest';
import { dirFor, strings } from './i18n.js';

describe('i18n', () => {
  it('has identical keys in English and Arabic', () => {
    expect(Object.keys(strings.ar).sort()).toEqual(Object.keys(strings.en).sort());
  });

  it('has no empty strings and matching suggestion/stage counts', () => {
    for (const lang of ['en', 'ar'] as const) {
      for (const [key, value] of Object.entries(strings[lang])) {
        if (typeof value === 'string') expect(value.trim(), `${lang}.${key}`).not.toBe('');
        if (Array.isArray(value)) {
          expect(value.length, `${lang}.${key}`).toBeGreaterThan(0);
          for (const item of value) expect(item.trim()).not.toBe('');
        }
      }
    }
    expect(strings.ar.suggestions).toHaveLength(strings.en.suggestions.length);
    expect(strings.ar.stageNames).toHaveLength(5);
    expect(strings.ar.stageDescriptions).toHaveLength(5);
  });

  it('Arabic strings actually contain Arabic script', () => {
    expect(strings.ar.appTitle).toMatch(/[\u0600-\u06FF]/);
    expect(strings.ar.suggestions[0]).toMatch(/[\u0600-\u06FF]/);
    expect(strings.ar.unconfirmed).toMatch(/[\u0600-\u06FF]/);
  });

  it('maps language to document direction', () => {
    expect(dirFor('ar')).toBe('rtl');
    expect(dirFor('en')).toBe('ltr');
  });

  it('keeps the unconfirmed caveats in both languages', () => {
    expect(strings.en.factDatesValue).toMatch(/not final/);
    expect(strings.en.factVenueValue).toMatch(/proposed/);
    expect(strings.en.factRegistrationValue).toMatch(/Not open/);
    expect(strings.ar.factDatesValue).toMatch(/مش نهائية/);
    expect(strings.ar.factVenueValue).toMatch(/مقترح/);
    expect(strings.ar.factRegistrationValue).toMatch(/ما فتحش/);
  });
});
