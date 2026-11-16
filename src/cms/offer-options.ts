// Listy wartości wspólne dla panelu (src/cms/keystatic) i odczytu (src/cms/schemas). Bez zależności od zod/Keystatic.
import type { IconName } from '@/components/ui/icons';

export const BINDING_TYPES = ['zeszytowa', 'klejona', 'spiralna'] as const;
export const COPY_COLORS = ['bialy', 'czerwony', 'niebieski', 'zolty', 'zielony'] as const;

/** Ikony do wyboru przy usłudze (nazwy z src/components/ui/icons.ts). */
export const SERVICE_ICONS = [
  'magnifier',
  'cmr',
  'box',
  'pantone',
  'guillotine',
  'rollers',
  'ink',
  'densitometer',
] as const satisfies readonly IconName[];
