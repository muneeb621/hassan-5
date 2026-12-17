import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../components/layout/AuthLayout';
import Button from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { apiError } from '../../lib/api';
import { ROLE_OPTIONS } from '../../lib/constants';
import { cn } from '../../lib/utils';

const strengthLabels = ['Too short', 'Weak', 'Fair', 'Strong', 'Excellent'];

function scorePassword(value) {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.min(4, score);
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    role: 'attendee',
    consent: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const strength = useMemo(() => scorePassword(form.password), [form.password]);
  const needsCompany = form.role === 'exhibitor' || form.role === 'organizer';

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.consent) {
      setError('Please accept the privacy terms to create an account.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        consent: true,
      };
      if (needsCompany && form.companyName.trim()) payload.companyName = form.companyName.trim();
      const user = await register(payload);
      toast.success(`Welcome to EventSphere, ${user.name.split(' ')[0]}!`);
      navigate('/app/dashboard', { replace: true });
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your universe."
      subtitle="Pick the role that fits you today. You can explore every public expo before you commit."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="label">I am joining as</span>
          <div className="grid gap-2 sm:grid-cols-3">
            {ROLE_OPTIONS.map((option) => {
              const active = form.role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setForm((previous) => ({ ...previous, role: option.value }))}
                  className={cn(
                    'relative rounded-xl border p-3 text-left transition',
                    active
                      ? 'border-violet-400/50 bg-violet-500/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,.08)]'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="role-check"
                      className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-violet-500 text-white"
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </motion.span>
                  )}
                  <p className={cn('text-[12px] font-semibold', active ? 'text-white' : 'text-zinc-200')}>
                    {option.title}
                  </p>
                  <p className="mt-1 text-[10px] leading-snug text-zinc-500">{option.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <Field label="Full name" htmlFor="name">
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              id="name"
              required
              minLength={2}
              autoComplete="name"
              value={form.name}
              onChange={(event) => setForm((previous) => ({ ...previous, name: event.target.value }))}
              placeholder="Ada Lovelace"
              className="pl-10"
            />
          </div>
        </Field>

        <Field label="Email address" htmlFor="email">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
              placeholder="you@company.com"
              className="pl-10"
            />
          </div>
        </Field>

        {needsCompany && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
            <Field
              label={form.role === 'organizer' ? 'Organization name' : 'Company name'}
              htmlFor="companyName"
              hint="You can refine this later in settings."
            >
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  id="companyName"
                  value={form.companyName}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, companyName: event.target.value }))
                  }
                  placeholder={form.role === 'organizer' ? 'Lumen Events' : 'Nova Robotics'}
                  className="pl-10"
                />
              </div>
            </Field>
          </motion.div>
        )}

        <Field label="Password" htmlFor="password" error={error}>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, password: event.target.value }))
              }
              placeholder="At least 8 characters"
              className="pl-10 pr-11"
              invalid={Boolean(error)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-zinc-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={cn(
                      'h-1 flex-1 rounded-full transition',
                      index < strength
                        ? strength >= 3
                          ? 'bg-emerald-400'
                          : strength === 2
                            ? 'bg-amber-400'
                            : 'bg-red-400'
                        : 'bg-white/[0.08]',
                    )}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-[10px] text-zinc-500">
                {strengthLabels[strength]}
              </span>
            </div>
          )}
        </Field>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-zinc-400">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, consent: event.target.checked }))
            }
            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-white/20 bg-white/5 accent-violet-500"
          />
          <span>
            I agree to EventSphere’s privacy terms and consent to my profile being visible to other
            event participants.
          </span>
        </label>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Create account <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-zinc-600">
        <Sparkles className="h-3 w-3 text-violet-400/70" />
        Free to explore · no credit card required
      </p>
    </AuthLayout>
  );
}
