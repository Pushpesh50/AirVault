import { useEffect, useId, useRef } from 'react';

const MODAL_SIZES = {
  sm: 'w-full max-w-md',
  md: 'w-full max-w-lg',
  lg: 'w-full max-w-2xl',
  xl: 'w-full max-w-4xl',
};

/**
 * Accessible Modal component built on the native <dialog> element and showModal().
 * Follows Modern Web Guidance:
 * - Native top-layer promotion, inert background, focus containment, and focus restoration
 * - Supports closedby="any" (light-dismiss) with pointerdown/pointerup bounding-box fallback
 * - Preserves root scrollbar via CSS overscroll-behavior: contain (no body overflow lock)
 * - Resets dialog.returnValue on close to avoid stale values across openings
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  ariaLabel,
  size = 'md',
  closeOnBackdropClick = true,
  closeOnEsc = true,
  initialFocusRef = null,
  footer = null,
  children,
  className = '',
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  const closedByValue = !closeOnEsc
    ? 'none'
    : closeOnBackdropClick
      ? 'any'
      : 'closerequest';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      const target =
        initialFocusRef?.current ??
        dialog.querySelector('[data-autofocus], [autofocus]');
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialFocusRef]);

  // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !closeOnBackdropClick || !closeOnEsc) return undefined;
    if ('closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event) => {
      pressedOutsideRef.current = isOutside(event);
    };

    const handlePointerUp = (event) => {
      if (pressedOutsideRef.current && isOutside(event)) {
        dialog.close('backdrop');
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [closeOnBackdropClick, closeOnEsc]);

  const handleCancel = (event) => {
    if (!closeOnEsc) {
      event.preventDefault();
    }
  };

  const handleClose = () => {
    const dialog = dialogRef.current;
    const reason = dialog?.returnValue || 'dismiss';
    if (dialog) {
      dialog.returnValue = '';
    }
    if (isOpen) {
      onClose?.(reason);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel || 'Modal dialog' : undefined}
      onCancel={handleCancel}
      onClose={handleClose}
      {...({ closedby: closedByValue })}
      className={[
        'av-modal text-left',
        MODAL_SIZES[size] ?? MODAL_SIZES.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          {title ? (
            <h1
              id={titleId}
              className="text-lg font-bold leading-snug text-av-navy sm:text-xl"
            >
              {title}
            </h1>
          ) : null}
          {subtitle ? (
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close('close-button')}
          aria-label="Close modal"
          className="inline-flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-av-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
        {children}
      </div>

      {footer ? (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
