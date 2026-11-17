// Cloudflare Turnstile w przeglądarce: skrypt ładowany leniwie (przy pierwszym otwarciu formularza),
// widżet renderowany jawnie. Klucz strony pochodzi z `PUBLIC_TURNSTILE_SITE_KEY` (patrz .dev.vars.example);
// bez niego używamy publicznego klucza testowego Cloudflare, który zawsze przechodzi.

/** Publiczny klucz testowy Cloudflare (tylko dev/preview; w produkcji ustaw prawdziwy klucz strony). */
export const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface RenderOptions {
  sitekey: string;
  language?: string;
  theme?: 'light' | 'dark' | 'auto';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: RenderOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export interface TurnstileHandle {
  /** Aktualny token albo pusty napis (jeszcze nie zweryfikowano / wygasł). */
  getToken: () => string;
  /** Token jest jednorazowy: po każdej wysyłce (udanej lub nie) trzeba wywołać reset. */
  reset: () => void;
  remove: () => void;
}

export interface TurnstileOptions {
  siteKey: string;
  language: string;
  onToken: (token: string) => void;
  onFailure: () => void;
}

let loading: Promise<TurnstileApi> | undefined;

/** Resolves ze `window.turnstile`; kolejne wywołania dostają ten sam obiecany skrypt. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.addEventListener('load', () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error('Turnstile unavailable'));
    });
    script.addEventListener('error', () => reject(new Error('Turnstile failed to load')));
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = undefined; // pozwala spróbować ponownie przy następnym otwarciu
    throw error;
  });
  return loading;
}

/** Renderuje widżet w kontenerze i zwraca uchwyt do tokenu. Błąd ładowania skryptu = odrzucona obietnica. */
export async function renderTurnstile(
  container: HTMLElement,
  options: TurnstileOptions,
): Promise<TurnstileHandle> {
  const api = await loadTurnstile();
  let token = '';
  const widgetId = api.render(container, {
    sitekey: options.siteKey,
    language: options.language,
    theme: 'light',
    callback: (value) => {
      token = value;
      options.onToken(value);
    },
    'expired-callback': () => {
      token = '';
      options.onToken('');
    },
    'error-callback': () => {
      token = '';
      options.onFailure();
    },
  });
  return {
    getToken: () => token,
    reset: () => {
      token = '';
      options.onToken('');
      api.reset(widgetId);
    },
    remove: () => api.remove(widgetId),
  };
}
