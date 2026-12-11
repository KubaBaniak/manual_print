import { describe, expect, it } from 'vitest';

import { jobSeoDescription, jobSeoTitle, jobShortName } from './job-seo';

describe('job SEO text', () => {
  it('uses the first segment before a comma, lowercased', () => {
    expect(jobShortName('Introligator, operator maszyn introligatorskich')).toBe('introligator');
    expect(jobShortName('Maszynista offsetowy')).toBe('maszynista offsetowy');
  });

  it('builds the approved titles', () => {
    expect(jobSeoTitle('Maszynista offsetowy')).toBe('Praca: maszynista offsetowy, Jarocin | Manual Print');
    expect(jobSeoTitle('Introligator, operator maszyn introligatorskich')).toBe(
      'Praca: introligator, Jarocin | Manual Print',
    );
  });

  it('builds the description', () => {
    expect(jobSeoDescription('Introligator, x')).toBe(
      'Praca: introligator w drukarni Manual Print w Jarocinie. Pełny etat, jedna zmiana pon.–pt. Sprawdź wymagania i aplikuj.',
    );
  });
});
