import { useEffect, useId, useRef, useState } from 'react';
import {
  announceFieldError,
  clearFieldAnnouncement,
} from '../../utils/a11yAnnouncer';

function PasswordToggleIcon({ visible }) {
  if (visible) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.5" />
        <path d="M1 1l22 22" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      role="img"
      aria-label="Error"
      viewBox="0 0 20 20"
      className="mt-0.5 h-4 w-4 shrink-0 fill-current"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function Input({
  id,
  name,
  label,
  hideLabel = false,
  type = 'text',
  multiline = false,
  rows = 4,
  value,
  defaultValue,
  onChange,
  onBlur,
  onInvalid,
  placeholder,
  helperText,
  error,
  required = false,
  showPasswordToggle = false,
  leftIcon = null,
  rightSlot = null,
  autoComplete,
  autoCorrect,
  autoCapitalize,
  spellCheck,
  inputMode,
  enterKeyHint,
  pattern,
  minLength,
  maxLength,
  disabled = false,
  readOnly = false,
  className = '',
  inputClassName = '',
  containerClassName = '',
  ref,
  ...rest
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const toggleWarnId = `${inputId}-pw-warn`;

  const innerRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [nativeError, setNativeError] = useState('');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [hasBlurred, setHasBlurred] = useState(false);

  const assignRef = (node) => {
    innerRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  useEffect(() => {
    const form = innerRef.current?.form;
    if (!form) return undefined;

    const handleFormReset = () => {
      setNativeError('');
      setHasInteracted(false);
      setHasBlurred(false);
      clearFieldAnnouncement(inputId);
    };

    form.addEventListener('reset', handleFormReset);
    return () => form.removeEventListener('reset', handleFormReset);
  }, [inputId]);

  const activeError = error || nativeError;
  const hasError = Boolean(activeError);
  const canTogglePassword = !multiline && type === 'password' && showPasswordToggle;
  const effectiveType = canTogglePassword && revealed ? 'text' : type;

  const describedBy = [helperText && helperId, hasError && errorId]
    .filter(Boolean)
    .join(' ');

  const isIdentifierField =
    type === 'email' ||
    type === 'url' ||
    type === 'search' ||
    autoComplete === 'username';

  const syncValidation = (target, shouldAnnounce) => {
    if (!target?.checkValidity) return;

    if (target.validity.valid) {
      setNativeError('');
      clearFieldAnnouncement(inputId);
      return;
    }

    const message = target.validationMessage || 'Please check this field.';
    setNativeError(message);
    if (shouldAnnounce) {
      const labelText = typeof label === 'string' ? label : name || 'Field';
      announceFieldError(inputId, labelText, message);
    }
  };

  const handleChange = (event) => {
    setHasInteracted(true);
    if (hasBlurred || nativeError) {
      syncValidation(event.target, false);
    }
    onChange?.(event);
  };

  const handleBlur = (event) => {
    setHasBlurred(true);
    if (hasInteracted || required || event.target.value !== '') {
      syncValidation(event.target, !error);
    }
    onBlur?.(event);
  };

  const handleInvalid = (event) => {
    setHasInteracted(true);
    setHasBlurred(true);
    syncValidation(event.target, false);
    onInvalid?.(event);
  };

  const stateClasses = hasError
    ? 'border-red-700 bg-red-50/70'
    : 'border-slate-400 hover:border-slate-500 focus-visible:border-av-blue';

  const hasRightAddon = Boolean(rightSlot || canTogglePassword);
  const paddingClasses = multiline
    ? 'min-h-24 px-3.5 py-3 leading-relaxed'
    : `min-h-12 py-2.5 ${leftIcon ? 'pl-10' : 'pl-3.5'} ${hasRightAddon ? 'pr-12' : 'pr-3.5'}`;

  const controlClasses = `av-input w-full rounded-lg border bg-white text-base text-slate-900 placeholder:text-slate-500 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-av-blue disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 read-only:bg-slate-50 read-only:text-slate-700 ${stateClasses} ${paddingClasses} ${inputClassName}`.trim();

  const controlProps = {
    ref: assignRef,
    id: inputId,
    name,
    value,
    defaultValue,
    placeholder,
    required,
    pattern,
    minLength,
    maxLength,
    disabled,
    readOnly,
    autoComplete,
    autoCorrect: autoCorrect ?? (isIdentifierField ? 'off' : undefined),
    autoCapitalize: autoCapitalize ?? (isIdentifierField ? 'none' : undefined),
    spellCheck: spellCheck ?? (isIdentifierField ? false : undefined),
    inputMode,
    enterKeyHint,
    'aria-invalid': hasError ? 'true' : 'false',
    'aria-describedby': describedBy || undefined,
    onChange: handleChange,
    onBlur: handleBlur,
    onInvalid: handleInvalid,
    className: controlClasses,
    ...rest,
  };

  return (
    <div
      className={`flex flex-col gap-1.5 text-left ${containerClassName} ${className}`.trim()}
    >
      {label && (
        <label
          htmlFor={inputId}
          className={
            hideLabel
              ? 'visually-hidden'
              : 'inline-flex items-center gap-1 text-sm font-semibold text-slate-800'
          }
        >
          <span>{label}</span>
          {required && (
            <span aria-hidden="true" className="text-red-700">
              *
            </span>
          )}
        </label>
      )}

      {helperText && (
        <p id={helperId} className="text-xs leading-snug text-slate-600">
          {helperText}
        </p>
      )}

      <div className="relative flex items-center">
        {!multiline && leftIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500"
          >
            {leftIcon}
          </span>
        )}

        {multiline ? (
          <textarea rows={rows} {...controlProps} />
        ) : (
          <input type={effectiveType} {...controlProps} />
        )}

        {canTogglePassword ? (
          <>
            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              aria-pressed={revealed}
              aria-label="Show password"
              title={revealed ? 'Hide password' : 'Show password'}
              aria-describedby={toggleWarnId}
              className="absolute right-1.5 inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-av-navy focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-av-blue"
            >
              <PasswordToggleIcon visible={revealed} />
            </button>
            <span id={toggleWarnId} className="visually-hidden">
              Warning: this will display your password on the screen.
            </span>
          </>
        ) : (
          !multiline &&
          rightSlot && (
            <div className="absolute right-2 flex items-center">{rightSlot}</div>
          )
        )}
      </div>

      {hasError && (
        <p
          id={errorId}
          className="mt-0.5 flex items-start gap-1.5 text-sm font-medium text-red-700"
        >
          <ErrorIcon />
          <span>{activeError}</span>
        </p>
      )}
    </div>
  );
}
