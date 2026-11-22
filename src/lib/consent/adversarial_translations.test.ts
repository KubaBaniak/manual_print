/* eslint-disable unicorn/filename-case -- adversarial_* filenames are required by the task */
import { describe, expect, it } from 'vitest';

import { url } from '@/i18n/routes';

import { deTranslation } from './translations-de';
import { enTranslation } from './translations-en';
import { plTranslation } from './translations-pl';

interface TranslationLike {
  consentModal: { description: string; acceptAllBtn: string; acceptNecessaryBtn: string };
  preferencesModal: {
    acceptAllBtn: string;
    acceptNecessaryBtn: string;
    sections: Array<{ linkedCategory: string }>;
  };
}

const CASES = [
  { lang: 'pl' as const, build: plTranslation },
  { lang: 'en' as const, build: enTranslation },
  { lang: 'de' as const, build: deTranslation },
];

const FORBIDDEN_TOOLS = [
  'hotjar',
  'hubspot',
  'linkedin',
  'tiktok',
  'twitter',
  'pinterest',
  'snapchat',
  'criteo',
  'clarity',
  'matomo',
  'segment',
  'mixpanel',
  'yandex',
];

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const child of value) collectStrings(child, out);
  } else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) collectStrings(child, out);
  }
  return out;
}

function asTranslation(value: unknown): TranslationLike {
  return value as TranslationLike;
}

describe('consent translations privacy links', () => {
  it('links each language to its own privacy policy url ending with a slash', () => {
    for (const { lang, build } of CASES) {
      const privacyUrl = url(lang, 'privacy');
      expect(privacyUrl.endsWith('/')).toBe(true);
      expect(asTranslation(build(privacyUrl)).consentModal.description).toContain(`href="${privacyUrl}"`);
    }
  });

  it('uses a safe single anchor and never javascript: links', () => {
    for (const { lang, build } of CASES) {
      const description = asTranslation(build(url(lang, 'privacy'))).consentModal.description;
      expect(description.match(/<a /g)).toHaveLength(1);
      expect(description).not.toContain('javascript:');
    }
  });
});

describe('consent translations content completeness', () => {
  it('contains no empty or whitespace-only strings', () => {
    for (const { lang, build } of CASES) {
      const strings = collectStrings(build(url(lang, 'privacy')));
      expect(strings.length).toBeGreaterThan(0);
      for (const text of strings) expect(text.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps the reject button distinct from accept-all in both modals', () => {
    for (const { lang, build } of CASES) {
      const translation = asTranslation(build(url(lang, 'privacy')));
      expect(translation.consentModal.acceptNecessaryBtn).not.toBe(translation.consentModal.acceptAllBtn);
      expect(translation.preferencesModal.acceptNecessaryBtn).not.toBe(
        translation.preferencesModal.acceptAllBtn,
      );
    }
  });
});

describe('consent translations category and tool claims', () => {
  it('maps sections to the same four categories in every language', () => {
    for (const { lang, build } of CASES) {
      const sections = asTranslation(build(url(lang, 'privacy'))).preferencesModal.sections;
      expect(sections.map((section) => section.linkedCategory).sort()).toEqual([
        'analytics',
        'external',
        'marketing',
        'necessary',
      ]);
    }
  });

  it('mentions only the tools that are actually integrated', () => {
    for (const { lang, build } of CASES) {
      const text = collectStrings(build(url(lang, 'privacy')))
        .join(' ')
        .toLowerCase();
      for (const tool of FORBIDDEN_TOOLS) expect(text).not.toContain(tool);
      expect(text).toContain('google analytics');
      expect(text).toContain('google ads');
      expect(text).toContain('turnstile');
    }
  });

  it('leaves no unreviewed placeholders inside user-visible text', () => {
    for (const { lang, build } of CASES) {
      for (const text of collectStrings(build(url(lang, 'privacy')))) {
        expect(text.toLowerCase()).not.toContain('todo');
        expect(text.toLowerCase()).not.toContain('lorem');
      }
    }
  });
});

describe('consent translations url forwarding', () => {
  it('embeds the exact url it is given, not a hardcoded one', () => {
    const sentinel = '/custom/privacy-policy/';
    for (const { build } of CASES) {
      expect(asTranslation(build(sentinel)).consentModal.description).toContain(`href="${sentinel}"`);
    }
  });
});
