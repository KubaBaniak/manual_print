// Ręczny montaż wyspy szybkiego kontaktu (ładowany dynamicznie przez `quick-contact-loader.ts` przy pierwszym
// zamiarze użytkownika). Rozwiązuje się, gdy nasłuchiwanie kliknięć `[data-quick]` jest już podpięte.
import { createRoot } from 'react-dom/client';

import { QuickContact, type QuickContactProps } from '@/components/islands/QuickContact';

export function mountQuickContact(container: HTMLElement, props: QuickContactProps): Promise<void> {
  return new Promise((resolve) => {
    createRoot(container).render(<QuickContact {...props} onReady={resolve} />);
  });
}
