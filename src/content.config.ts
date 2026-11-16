// Kolekcje Astro czytające treść z Keystatic. Schematy: src/cms/schemas/ (pola jak w src/cms/keystatic/).
import { defineCollection } from 'astro:content';

import { glob } from 'astro/loaders';

import { certificateSchema, companySchema, jobOfferSchema } from './cms/schemas/company';
import { homeSchema } from './cms/schemas/home';
import {
  articleSchema,
  careersSchema,
  contactSchema,
  filePrepSchema,
  leadPageSchema,
  privacySchema,
  serviceSchema,
} from './cms/schemas/localized';
import { historySchema, machineSchema, paperSchema, portfolioSchema } from './cms/schemas/shared';

function files(dir: string, pattern = '*.yaml') {
  return glob({ base: `./src/content/${dir}`, pattern });
}

/** Per-language singleton, e.g. src/content/strony/pl/home.yaml → id „pl/home”. */
function pageFiles(name: string, ext: 'yaml' | 'mdoc') {
  return files('strony', `*/${name}.${ext}`);
}

export const collections = {
  uslugi: defineCollection({ loader: files('uslugi', '*/*.mdoc'), schema: serviceSchema }),
  poradnik: defineCollection({ loader: files('poradnik', '*/*.mdoc'), schema: articleSchema }),
  ofertyPracy: defineCollection({ loader: files('oferty-pracy', '*.mdoc'), schema: jobOfferSchema }),
  home: defineCollection({ loader: pageFiles('home', 'yaml'), schema: homeSchema }),
  oferta: defineCollection({ loader: pageFiles('oferta', 'mdoc'), schema: leadPageSchema }),
  przygotowanie: defineCollection({
    loader: pageFiles('przygotowanie-plikow', 'mdoc'),
    schema: filePrepSchema,
  }),
  oNas: defineCollection({ loader: pageFiles('o-nas', 'mdoc'), schema: leadPageSchema }),
  kariera: defineCollection({ loader: pageFiles('kariera', 'yaml'), schema: careersSchema }),
  kontakt: defineCollection({ loader: pageFiles('kontakt', 'yaml'), schema: contactSchema }),
  polityka: defineCollection({ loader: pageFiles('polityka-prywatnosci', 'mdoc'), schema: privacySchema }),
  papiery: defineCollection({ loader: files('papiery'), schema: paperSchema }),
  maszyny: defineCollection({ loader: files('maszyny'), schema: machineSchema }),
  historia: defineCollection({ loader: files('historia'), schema: historySchema }),
  realizacje: defineCollection({ loader: files('realizacje'), schema: portfolioSchema }),
  certyfikaty: defineCollection({ loader: files('certyfikaty'), schema: certificateSchema }),
  firma: defineCollection({
    loader: glob({ base: './src/content/global', pattern: 'firma.yaml' }),
    schema: companySchema,
  }),
};
