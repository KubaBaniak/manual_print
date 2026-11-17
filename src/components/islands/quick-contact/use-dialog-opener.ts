// Natywny <dialog> otwierany kliknięciem w dowolny element `[data-quick]` na stronie. Bez JS taki element to zwykły
// link do strony kontaktu. Po zamknięciu fokus wraca do elementu, który otworzył okno.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

const TRIGGER = '[data-quick]';
const AUTOFOCUS = '[data-autofocus]';

function isModifiedClick(event: MouseEvent): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

interface DialogOpener {
  dialogRef: RefObject<HTMLDialogElement | null>;
  open: boolean;
  close: () => void;
}

export function useDialogOpener(onOpen?: () => void, onReady?: () => void): DialogOpener {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const onOpenRef = useRef(onOpen);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    onOpenRef.current = onOpen;
  });

  useEffect(() => {
    const target = dialogRef.current;
    if (!target) return undefined;
    const dialog: HTMLDialogElement = target;
    function handleClick(event: MouseEvent): void {
      const trigger = event.target instanceof Element ? event.target.closest<HTMLElement>(TRIGGER) : null;
      if (!trigger || event.defaultPrevented || isModifiedClick(event)) return;
      event.preventDefault();
      openerRef.current = trigger;
      onOpenRef.current?.();
      if (!dialog.open) dialog.showModal();
      setOpen(true);
      dialog.querySelector<HTMLElement>(AUTOFOCUS)?.focus();
    }
    function handleClose(): void {
      setOpen(false);
      // Przeglądarki z natywnym przywracaniem fokusu to zrobią same; reszta (np. starszy Safari) dostaje to tutaj.
      if (openerRef.current?.isConnected) openerRef.current.focus();
    }
    document.addEventListener('click', handleClick);
    dialog.addEventListener('close', handleClose);
    // Nasłuchiwanie podpięte: loader może powtórzyć kliknięcie.
    onReady?.();
    return () => {
      document.removeEventListener('click', handleClick);
      dialog.removeEventListener('close', handleClose);
    };
  }, []);

  const close = useCallback(() => dialogRef.current?.close(), []);
  return { dialogRef, open, close };
}
