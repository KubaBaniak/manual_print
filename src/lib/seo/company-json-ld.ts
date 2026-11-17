// LocalBusiness z adresami logo i zdjęcia (absolutne URL-e zoptymalizowanych obrazów), wspólny dla strony głównej i kontaktu.
import { getImage } from 'astro:assets';

import type { ImageMetadata } from 'astro';

import logo from '@/assets/images/marka/logo.png';
import type { Company } from '@/lib/content/queries';
import { localBusiness } from '@/lib/seo/json-ld';

async function absoluteImage(src: ImageMetadata, site: URL, width: number): Promise<string> {
  return new URL((await getImage({ src, width })).src, site).href;
}

export async function companyJsonLd(
  company: Company,
  site: URL | undefined,
  photo?: ImageMetadata | null,
): Promise<object> {
  const base = site ?? new URL('https://www.manualprint.pl');
  return localBusiness(company, {
    logo: await absoluteImage(logo, base, 512),
    image: photo ? await absoluteImage(photo, base, 1200) : undefined,
  });
}
