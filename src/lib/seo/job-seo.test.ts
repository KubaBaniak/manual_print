import { describe, expect, it } from 'vitest';

import { jobSeoDescription, jobSeoTitle, jobShortName } from './job-seo';

describe('job SEO text', () => {
  it('uses the first segment before a comma, lowercasing only the first letter', () => {
    expect(jobShortName('Introligator, operator maszyn introligatorskich')).toBe('introligator');
    expect(jobShortName('Maszynista offsetowy')).toBe('maszynista offsetowy');
    expect(jobShortName('Operator CTP')).toBe('operator CTP');
  });

  it('builds the approved titles', () => {
    const base = { place: 'Jarocin', workType: 'pelny' } as const;
    expect(jobSeoTitle({ ...base, position: 'Maszynista offsetowy' })).toBe(
      'Praca: maszynista offsetowy, Jarocin | Manual Print',
    );
    expect(jobSeoTitle({ ...base, position: 'Introligator, operator maszyn introligatorskich' })).toBe(
      'Praca: introligator, Jarocin | Manual Print',
    );
  });

  it('builds the description from the offer fields', () => {
    expect(jobSeoDescription({ position: 'Introligator, x', place: 'Jarocin', workType: 'pelny' })).toBe(
      'Praca: introligator w drukarni Manual Print w Jarocinie. Pełny etat, jedna zmiana pon.–pt. Sprawdź wymagania i aplikuj.',
    );
    expect(jobSeoDescription({ position: 'Pakowacz', place: 'Cielcza', workType: 'zmianowa' })).toBe(
      'Praca: pakowacz w drukarni Manual Print (Cielcza). Praca zmianowa. Sprawdź wymagania i aplikuj.',
    );
  });
});
