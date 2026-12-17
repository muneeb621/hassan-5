import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../components/layout/AuthLayout';
import Button from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import api, { apiError } from '../../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setSent(true);
      setDevResetUrl(data.devResetUrl || '');
      toast.success('Reset instructions sent');
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password."
      subtitle="Enter the email tied to your EventSphere account and we will send a single-use reset link."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-violet-300 hover:text-violet-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.07] p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <Mail className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-semibold text-white">Check your inbox</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
              If <span className="text-zinc-200">{email}</span> matches an account, a reset link is
              on its way. It expires in 30 minutes and can be used once.
            </p>
          </div>

          {devResetUrl && (
            <div className="rounded-2xl border border-violet-400/25 bg-violet-500/[0.07] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                Development shortcut
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-400">
                Email delivery is stubbed in this build. Use the generated link below to finish the
                flow.
              </p>
              <Button
                as="a"
                href={devResetUrl}
                variant="secondary"
                size="sm"
                className="mt-3"
                icon={ExternalLink}
              >
                Open reset link
              </Button>
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[11px] leading-relaxed text-zinc-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600" />
            For your security we respond the same way whether or not an account exists, so nobody can
            probe for registered emails.
          </div>

          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              setSent(false);
              setDevResetUrl('');
            }}
          >
            Send to a different email
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email address" htmlFor="email" error={error}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                id="email"
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                className="pl-10"
                invalid={Boolean(error)}
              />
            </div>
          </Field>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            Send reset link <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
