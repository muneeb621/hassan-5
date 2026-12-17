import { cn } from '../../lib/utils';
import { Spinner } from './Spinner';

const variants = {
  primary:
    'bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400 text-white shadow-glow hover:brightness-110 active:brightness-95',
  secondary: 'glass text-white hover:border-white/20 hover:bg-white/[0.08]',
  outline: 'border border-white/15 text-zinc-200 hover:border-white/30 hover:bg-white/[0.05]',
  ghost: 'text-zinc-300 hover:bg-white/[0.06] hover:text-white',
  danger: 'bg-red-500/90 text-white hover:bg-red-500 shadow-[0_10px_30px_-12px_rgba(239,68,68,.6)]',
  success:
    'bg-emerald-500/90 text-ink-950 font-semibold hover:bg-emerald-400 shadow-[0_10px_30px_-12px_rgba(52,211,153,.5)]',
};

const sizes = {
  xs: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  sm: 'h-9 gap-2 rounded-lg px-3.5 text-[13px]',
  md: 'h-11 gap-2 rounded-xl px-5 text-sm',
  lg: 'h-12 gap-2.5 rounded-xl px-6 text-sm',
  icon: 'h-9 w-9 rounded-lg',
};

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  className,
  children,
  disabled,
  type,
  ...props
}) {
  const isDisabled = disabled || loading;
  return (
    <Component
      {...(Component === 'button' ? { type: type || 'button', disabled: isDisabled } : {})}
      className={cn(
        'inline-flex select-none items-center justify-center font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Spinner />
      ) : (
        Icon && <Icon className={size === 'xs' ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={2} />
      )}
      {children}
    </Component>
  );
}
