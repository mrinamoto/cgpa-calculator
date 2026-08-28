import { useEffect, useRef } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function isTopModal(element) {
  const modals = [...document.querySelectorAll('[aria-modal="true"]')];
  return modals.at(-1) === element;
}

export default function useModalKeyboard(modalRef, active, onEscape) {
  const escapeHandler = useRef(onEscape);

  useEffect(() => {
    escapeHandler.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) return undefined;

    const previousFocus = document.activeElement;
    const modal = modalRef.current;
    modal?.focus();

    const onKeyDown = (event) => {
      const current = modalRef.current;
      if (!current || !isTopModal(current)) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        escapeHandler.current?.();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusable = [...current.querySelectorAll(FOCUSABLE)].filter((element) => !element.hasAttribute('hidden'));
      if (!focusable.length) {
        event.preventDefault();
        current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [active, modalRef]);
}
