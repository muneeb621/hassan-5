import { useState } from 'react';
import { cn, initials } from '../../lib/utils';

const sizes = {
  xs: 'h-6 w-6 rounded-md text-[10px]',
  sm: 'h-8 w-8 rounded-lg text-[11px]',
  md: 'h-10 w-10 rounded-xl text-xs',
  lg: 'h-14 w-14 rounded-2xl text-base',
  xl: 'h-20 w-20 rounded-2xl text-xl',
  '2xl': 'h-24 w-24 rounded-3xl text-2xl',
};

const gradients = [
  'from-violet-500 to-indigo-500',
  'from-cyan-400 to-sky-500',
  'from-fuchsia-500 to-pink-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-indigo-500 to-cyan-400',
];

const hashString = (value = '') =>
  value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

export default function Avatar({ src, name = '', size = 'md', className, ring = false }) {
  const [failed, setFailed] = useState(false);
  const gradient = gradients[hashString(name) % gradients.length];

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold text-white',
        sizes[size],
        ring && 'ring-2 ring-white/15 ring-offset-2 ring-offset-ink-950',
        className,
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name || 'Avatar'}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span
          className={cn(
            'flex h-full w-full items-center justify-center bg-gradient-to-br',
            gradient,
          )}
        >
          {initials(name)}
        </span>
      )}
    </span>
  );
}
