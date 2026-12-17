import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Field({ label, htmlFor, hint, error, children, className }) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-red-300">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>
      )}
    </div>
  );
}

export function Input({ className, invalid, ...props }) {
  return (
    <input
      className={cn('input', invalid && 'border-red-400/60 focus:border-red-400', className)}
      {...props}
    />
  );
}

export function Textarea({ className, rows = 4, ...props }) {
  return <textarea rows={rows} className={cn('input resize-y', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <div className="relative">
      <select
        className={cn('input cursor-pointer appearance-none pr-10', className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
    </div>
  );
}
