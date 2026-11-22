import CookieConsent from 'vanilla-cookieconsent';

/** Oficjalne osadzenie Map Google (bez klucza API). Iframe powstaje dopiero po zgodzie. */
export const MAP_EMBED_SRC =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2457.849909399072' +
  '!2d17.502011476891038!3d51.97316107657148!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1' +
  '!3m3!1m2!1s0x470523ae653af0bf%3A0x3e1efcce7b34761c!2sMANUAL%20PRINT%20Sp.%20z%20o.o.' +
  '!5e0!3m2!1spl!2spl!4v1795364292566!5m2!1spl!2spl';

const EXTERNAL_CATEGORY = 'external';

interface ConsentEventDetail {
  cookie?: { categories?: readonly string[] };
}

interface MapEmbedElements {
  root: HTMLElement;
  placeholder: HTMLElement;
  frame: HTMLElement;
  consent: HTMLElement | null;
  button: HTMLButtonElement | null;
  title: string;
}

/** Czy zapisany wybór obejmuje kategorię treści zewnętrznych (mapę). */
export function hasExternalConsent(categories: readonly string[] | undefined): boolean {
  return categories?.includes(EXTERNAL_CATEGORY) ?? false;
}

/** Nowy wybór po włączeniu mapy: dotychczasowe kategorie + `external`, bez duplikatów. */
export function categoriesWithExternal(accepted: readonly string[] | undefined): string[] {
  const base = accepted ?? [];
  return base.includes(EXTERNAL_CATEGORY) ? [...base] : [...base, EXTERNAL_CATEGORY];
}

/** Wyciąga zaakceptowane kategorie z `event.detail` biblioteki CMP. */
export function categoriesFromEvent(detail: unknown): string[] | undefined {
  if (!detail || typeof detail !== 'object') return undefined;
  const { cookie } = detail as ConsentEventDetail;
  return Array.isArray(cookie?.categories) ? [...cookie.categories] : undefined;
}

function readMapEmbed(root: HTMLElement): MapEmbedElements | undefined {
  const placeholder = root.querySelector<HTMLElement>('[data-map-placeholder]');
  const frame = root.querySelector<HTMLElement>('[data-map-frame]');
  if (!placeholder || !frame) return undefined;

  return {
    root,
    placeholder,
    frame,
    consent: root.querySelector<HTMLElement>('[data-map-consent]'),
    button: root.querySelector<HTMLButtonElement>('[data-map-enable]'),
    title: root.dataset.mapTitle ?? '',
  };
}

function createIframe(elements: MapEmbedElements): HTMLIFrameElement {
  const iframe = document.createElement('iframe');
  iframe.src = MAP_EMBED_SRC;
  iframe.title = elements.title;
  iframe.setAttribute('loading', 'lazy');
  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('style', 'border:0');
  return iframe;
}

function showEmbed(elements: MapEmbedElements): void {
  if (!elements.frame.querySelector('iframe')) elements.frame.append(createIframe(elements));
  elements.frame.hidden = false;
  elements.placeholder.hidden = true;
  elements.root.dataset.mapState = 'embed';
}

function showPlaceholder(elements: MapEmbedElements): void {
  elements.frame.replaceChildren();
  elements.frame.hidden = true;
  elements.placeholder.hidden = false;
  elements.root.dataset.mapState = 'placeholder';
}

function syncEmbed(elements: MapEmbedElements, categories: readonly string[] | undefined): void {
  if (hasExternalConsent(categories)) showEmbed(elements);
  else showPlaceholder(elements);
}

function syncFromEvent(elements: MapEmbedElements, event: Event): void {
  syncEmbed(elements, categoriesFromEvent((event as CustomEvent).detail));
}

function acceptExternal(elements: MapEmbedElements): void {
  const accepted = CookieConsent.getUserPreferences().acceptedCategories;
  CookieConsent.acceptCategory(categoriesWithExternal(accepted));
  showEmbed(elements);
}

function initMapEmbed(root: HTMLElement): void {
  const elements = readMapEmbed(root);
  if (!elements) return;

  elements.consent?.removeAttribute('hidden');
  elements.button?.addEventListener('click', () => acceptExternal(elements));

  window.addEventListener('cc:onConsent', (event) => syncFromEvent(elements, event));
  window.addEventListener('cc:onChange', (event) => syncFromEvent(elements, event));

  syncEmbed(elements, CookieConsent.getUserPreferences().acceptedCategories);
}

/** Podłącza wszystkie osadzenia mapy na stronie do stanu zgody CMP. */
export function initMapEmbeds(scope: ParentNode = document): void {
  for (const root of scope.querySelectorAll<HTMLElement>('[data-map-embed]')) initMapEmbed(root);
}
