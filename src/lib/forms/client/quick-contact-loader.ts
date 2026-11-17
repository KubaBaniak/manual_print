// Lekki loader szybkiego kontaktu (bez Reacta): na pierwszy zamiar użytkownika pobiera wyspę, montuje ją i
// powtarza kliknięcie, żeby okno się otworzyło. Do tego czasu `[data-quick]` to zwykły link do /kontakt/.
import type { QuickContactProps } from '@/components/islands/QuickContact';

const TRIGGER = '[data-quick]';
const ROOT_ID = 'qc-root';
const TIMEOUT_MS = 8000;

type Mount = (container: HTMLElement, props: QuickContactProps) => Promise<void>;
let loading: Promise<Mount> | null = null;
let mounted = false;
let mounting: Promise<void> | null = null;

/** Tylko dev: strony bez wysp Astro nie dostają preambuły React Refresh, bez której Vite odrzuca moduły TSX. */
async function installDevPreamble(): Promise<void> {
  const target = window as unknown as Record<string, unknown>;
  if (target.__vite_plugin_react_preamble_installed__) return;
  const specifier = '/@react-refresh';
  const refresh = (await import(/* @vite-ignore */ specifier)) as {
    default: { injectIntoGlobalHook: (scope: Window) => void };
  };
  refresh.default.injectIntoGlobalHook(window);
  target.$RefreshReg$ = () => undefined;
  target.$RefreshSig$ = () => (type: unknown) => type;
  target.__vite_plugin_react_preamble_installed__ = true;
}

function load(): Promise<Mount> {
  loading ??= (import.meta.env.DEV ? installDevPreamble() : Promise.resolve())
    .then(() => import('@/components/islands/quick-contact/mount'))
    .then((module) => module.mountQuickContact);
  loading.catch(() => {
    loading = null;
  });
  return loading;
}

function trigger(event: Event): HTMLElement | null {
  return event.target instanceof Element ? event.target.closest<HTMLElement>(TRIGGER) : null;
}

function mount(): Promise<void> {
  mounting ??= mountOnce();
  mounting.catch(() => {
    mounting = null;
  });
  return mounting;
}

async function mountOnce(): Promise<void> {
  const root = document.getElementById(ROOT_ID);
  if (!root) throw new Error('missing root');
  const props: unknown = JSON.parse(root.dataset.props ?? '{}');
  const mountIsland = await load();
  await mountIsland(root, props as QuickContactProps);
  mounted = true;
}

function isModified(event: MouseEvent): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

async function handleClick(event: MouseEvent): Promise<void> {
  const link = trigger(event);
  if (!link || mounted || event.defaultPrevented || isModified(event)) return;
  event.preventDefault();
  try {
    await Promise.race([
      mount(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)),
    ]);
  } catch {
    // Brak sieci lub błąd importu: wracamy do zwykłego linku.
    if (link instanceof HTMLAnchorElement) window.location.href = link.href;
    return;
  }
  link.click();
}

function warm(event: Event): void {
  if (!mounted && trigger(event)) load().catch(() => undefined);
}

export function initQuickContactLoader(): void {
  for (const name of ['pointerenter', 'pointerdown', 'touchstart', 'focusin']) {
    document.addEventListener(name, warm, { capture: true, passive: true });
  }
  document.addEventListener('click', (event) => void handleClick(event));
}
