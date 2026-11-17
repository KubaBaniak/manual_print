// Hook widżetu Turnstile: renderuje go w kontenerze, gdy `enabled` (pierwsze otwarcie formularza), i udostępnia
// token. Token jest jednorazowy: po każdej wysyłce wywołaj `reset`. Po błędzie ładowania `reset` próbuje od nowa.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

import { renderTurnstile, type TurnstileHandle } from '@/lib/forms/client/turnstile-client';

interface UseTurnstileOptions {
  siteKey: string;
  language: string;
  enabled: boolean;
}

export interface TurnstileState {
  containerRef: RefObject<HTMLDivElement | null>;
  /** Aktualny token ('' dopóki widżet nie zweryfikuje użytkownika). */
  token: string;
  failed: boolean;
  /** Synchroniczny odczyt tokenu w obsłudze submitu (stan może być o render do tyłu). */
  getToken: () => string;
  reset: () => void;
}

export function useTurnstile({ siteKey, language, enabled }: UseTurnstileOptions): TurnstileState {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<TurnstileHandle | undefined>(undefined);
  const [token, setToken] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return undefined;
    let cancelled = false;
    const options = { siteKey, language, onToken: setToken, onFailure: () => setFailed(true) };
    renderTurnstile(container, options)
      .then((handle) => {
        if (cancelled) handle.remove();
        else handleRef.current = handle;
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      handleRef.current?.remove();
      handleRef.current = undefined;
    };
  }, [enabled, siteKey, language, attempt]);

  const getToken = useCallback(() => handleRef.current?.getToken() ?? '', []);
  const reset = useCallback(() => {
    if (handleRef.current && !failed) {
      handleRef.current.reset();
      return;
    }
    setFailed(false);
    setAttempt((value) => value + 1);
  }, [failed]);

  return { containerRef, token, failed, getToken, reset };
}
