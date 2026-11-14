/** „+48 62 720 14 20” → „tel:+48627201420” */
export function telHref(phone: string): string {
  return `tel:${phone.replaceAll(/[^\d+]/g, '')}`;
}
