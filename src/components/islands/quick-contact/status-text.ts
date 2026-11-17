// Tekst linii statusu (aria-live) pod formularzem: pierwszy błąd pola, błąd API albo prośba o chwilę cierpliwości.
import type { ContactState } from '@/components/islands/quick-contact/contact-form-state';
import type { QuickContactCopy } from '@/components/islands/quick-contact/copy';
import { apiErrorMessage, errorMessage } from '@/lib/forms/client/messages';
import { firstInvalidField } from '@/lib/forms/client/validate-contact';

export function statusText(
  state: Pick<ContactState, 'errors' | 'apiError' | 'waiting'>,
  copy: QuickContactCopy,
): string {
  const field = firstInvalidField(state.errors) ?? Object.keys(state.errors)[0];
  const key = field ? state.errors[field] : undefined;
  if (field && key) {
    return errorMessage({ common: copy.errors, specific: copy.quick.errors, field, key });
  }
  if (state.apiError) return apiErrorMessage(copy.api, state.apiError);
  return state.waiting ? copy.quick.waitingTurnstile : '';
}
