import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, Sparkles, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../components/layout/AuthLayout';
import Button from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { apiError } from '../../lib/api';
import { DEMO_ACCOUNTS } from '../../lib/constants';
import { cn } from '../../lib/utils';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoOpen, setDemoOpen] = useState(false);

  const redirectTo = location.state?.from || '/app/dashboard';

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(redirectTo, { replace: true });
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  const useDemo = (account) => {
    setForm({ email: account.email, password: account.password });
    setError('');
    setDemoOpen(false);
    toast.success(`${account.label} credentials filled`);
  };

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Sign in to manage your expos, booths and agenda — everything stays in sync."
      footer={
        <>
          New to EventSphere?{' '}
          <Link to="/register" className="font-semibold text-violet-300 hover:text-violet-200">
            Create an account
          </Link>
        </>
      }
    >
      <button
        type="button"
        onClick={() => setDemoOpen((value) => !value)}
        className="mb-5 flex w-full items-center justify-between gap-3 rounded-2xl border border-violet-400/25 bg-gradient-to-r from-violet-500/15 via-indigo-500/[0.07] to-cyan-400/[0.05] px-4 py-3 text-left transition hover:border-violet-400/40"
      >
        <span className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/20 text-violet-200">
            <Wand2 className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-[13px] font-semibold text-white">Try a demo account</span>
            <span className="block text-[11px] text-zinc-400">
              Instantly explore all four roles
            </span>
          </span>
        </span>
        <ArrowRight
          className={cn('h-4 w-4 text-violet-300 transition', demoOpen && 'rotate-90')}
        />
      </button>

      <AnimatePresence initial={false}>
        {demoOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-5 overflow-hidden"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => useDemo(account)}
                  className="group rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-violet-400/30 hover:bg-white/[0.06]"
                >
                  <p className="text-[11px] font-semibold text-white">{account.label}</p>
                  <p className="mt-0.5 truncate text-[10px] text-zinc-500">{account.email}</p>
                  <p className="mt-1 text-[10px] leading-snug text-zinc-600">{account.hint}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Email address" htmlFor="email">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
              placeholder="you@company.com"
              className="pl-10"
            />
          </div>
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          error={error}
        >
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, password: event.target.value }))
              }
              placeholder="Your password"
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
        </Field>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
            <input
              type="checkbox"
              defaultChecked
              className="h-3.5 w-3.5 rounded border-white/20 bg-white/5 accent-violet-500"
            />
            Keep me signed in
          </label>
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-violet-300 transition hover:text-violet-200"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Sign in <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/[0.08]" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-600">
          Or explore first
        </span>
        <span className="h-px flex-1 bg-white/[0.08]" />
      </div>

      <Button
        as={Link}
        to="/expos"
        variant="secondary"
        size="lg"
        className="mt-4 w-full"
        icon={Sparkles}
      >
        Browse expos without an account
      </Button>
    </AuthLayout>
  );
}
