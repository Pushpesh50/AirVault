/**
 * Reusable accessible Button component for AirVault.
 * Supports both `label` prop and `children` content, loading/disabled states,
 * leading/trailing decorative icons, and WCAG-compliant focus rings and target sizes.
 */
const VARIANT_CLASSES = {
  primary:
    'bg-av-blue text-white border border-transparent shadow-sm hover:bg-av-steel active:bg-av-navy focus-visible:outline-av-blue',
  secondary:
    'bg-av-navy text-white border border-transparent shadow-sm hover:bg-av-steel active:bg-av-navy-deep focus-visible:outline-av-navy',
  accent:
    'bg-amber-700 text-white border border-transparent shadow-sm hover:bg-amber-800 active:bg-amber-900 focus-visible:outline-amber-700',
  outline:
    'bg-white text-av-navy border border-slate-300 shadow-xs hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100 focus-visible:outline-av-blue',
  ghost:
    'bg-transparent text-slate-700 border border-transparent hover:bg-slate-100 hover:text-av-navy active:bg-slate-200 focus-visible:outline-av-blue',
  danger:
    'bg-red-700 text-white border border-transparent shadow-sm hover:bg-red-800 active:bg-red-900 focus-visible:outline-red-700',
};

const SIZE_CLASSES = {
  sm: 'min-h-10 px-3.5 py-2 text-sm gap-1.5 rounded-lg',
  md: 'min-h-11 px-4 py-2.5 text-sm sm:text-base gap-2 rounded-lg',
  lg: 'min-h-12 px-6 py-3 text-base gap-2.5 rounded-xl',
};

export function Button({
  label,
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  ref,
  ...rest
}) {
  const isDisabled = disabled || loading;
  const content = children ?? label;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading ? 'true' : undefined}
      className={[
        'inline-flex items-center justify-center font-semibold leading-snug transition-colors duration-150',
        'cursor-pointer select-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-55',
        'pointer-coarse:min-h-12',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      ) : leftIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {leftIcon}
        </span>
      ) : null}

      {content ? <span>{content}</span> : null}

      {!loading && rightIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {rightIcon}
        </span>
      ) : null}
    </button>
  );
}
