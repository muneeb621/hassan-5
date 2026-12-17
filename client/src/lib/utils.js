import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  differenceInCalendarDays,
  format,
  formatDistanceToNow,
  isSameDay,
} from 'date-fns';

export const cn = (...inputs) => twMerge(clsx(inputs));

export const fmtDate = (value, pattern = 'MMM d, yyyy') =>
  value ? format(new Date(value), pattern) : '—';

export const fmtDateTime = (value) => (value ? format(new Date(value), 'MMM d · h:mm a') : '—');

export const fmtTime = (value) => (value ? format(new Date(value), 'h:mm a') : '—');

export const fmtDay = (value) => (value ? format(new Date(value), 'EEEE, MMM d') : '—');

export const relativeTime = (value) =>
  value ? formatDistanceToNow(new Date(value), { addSuffix: true }) : '';

export const sameDay = (a, b) => isSameDay(new Date(a), new Date(b));

export const daysUntil = (value) => differenceInCalendarDays(new Date(value), new Date());

export const money = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export const compactNumber = (value) =>
  new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
    Number(value) || 0,
  );

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '??';

export const truncate = (value = '', max = 120) =>
  value.length > max ? `${value.slice(0, max).trim()}…` : value;

export const toDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60 * 1000).toISOString().slice(0, 16);
};

export const STATUS_TONES = {
  published: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  live: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  draft: 'border-zinc-400/25 bg-zinc-400/10 text-zinc-300',
  completed: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  cancelled: 'border-red-400/25 bg-red-400/10 text-red-300',
  pending: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  approved: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  rejected: 'border-red-400/25 bg-red-400/10 text-red-300',
  withdrawn: 'border-zinc-400/25 bg-zinc-400/10 text-zinc-400',
  allocated: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
  available: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  blocked: 'border-zinc-500/25 bg-zinc-500/10 text-zinc-400',
  registered: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-300',
  new: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
  reviewing: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  resolved: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  confirmed: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  scheduled: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  admin: 'border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-300',
  organizer: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
  exhibitor: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-300',
  attendee: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
};

export const toneFor = (status = '') =>
  STATUS_TONES[String(status).toLowerCase()] ||
  'border-white/10 bg-white/[0.04] text-zinc-300';

export const humanize = (value = '') =>
  String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

export const roleLabel = (role) =>
  ({ admin: 'Admin', organizer: 'Organizer', exhibitor: 'Exhibitor', attendee: 'Attendee' })[role] ||
  'Member';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const downloadText = (filename, content) => {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
