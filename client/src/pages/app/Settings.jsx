import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AtSign,
  Building2,
  Camera,
  Check,
  Compass,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { fmtDate, roleLabel } from '../../lib/utils';

const emptyPasswords = { currentPassword: '', newPassword: '', confirm: '' };

export default function Settings() {
  const { user, setUser, refreshUser } = useAuth();
  const avatarInput = useRef(null);
  const logoInput = useRef(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    title: '',
    bio: '',
    avatar: '',
    interests: '',
    companyName: '',
    companyWebsite: '',
    companyCategory: '',
    companyDescription: '',
    companyLogo: '',
    companyProducts: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [passwords, setPasswords] = useState(emptyPasswords);
  const [showPassword, setShowPassword] = useState(false);
  const [changing, setChanging] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      phone: user.phone || '',
      title: user.title || '',
      bio: user.bio || '',
      avatar: user.avatar || '',
      interests: (user.interests || []).join(', '),
      companyName: user.company?.name || '',
      companyWebsite: user.company?.website || '',
      companyCategory: user.company?.category || '',
      companyDescription: user.company?.description || '',
      companyLogo: user.company?.logo || '',
      companyProducts: (user.company?.products || []).join(', '),
    });
  }, [user]);

  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const upload = async (file, key) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Images must be under 5 MB.');
      return;
    }
    setUploading(key);
    try {
      const body = new FormData();
      body.append('file', file);
      const { data } = await api.post('/uploads', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set(key, data.data.url);
      toast.success('Image uploaded');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setUploading('');
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        title: form.title.trim(),
        bio: form.bio.trim(),
        avatar: form.avatar.trim(),
        interests: form.interests
          .split(',')
          .map((interest) => interest.trim())
          .filter(Boolean),
      };

      if (user.role !== 'attendee') {
        payload.company = {
          name: form.companyName.trim(),
          website: form.companyWebsite.trim(),
          category: form.companyCategory.trim(),
          description: form.companyDescription.trim(),
          logo: form.companyLogo.trim(),
          products: form.companyProducts
            .split(',')
            .map((product) => product.trim())
            .filter(Boolean),
        };
      }

      const { data } = await api.patch('/users/me', payload);
      setUser(data.data.user);
      toast.success('Profile saved');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    if (passwords.newPassword !== passwords.confirm) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setChanging(true);
    try {
      await api.patch('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords(emptyPasswords);
      toast.success('Password updated');
    } catch (error) {
      setPasswordError(apiError(error));
    } finally {
      setChanging(false);
    }
  };

  const showCompany = user?.role !== 'attendee';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account settings"
        title="Make EventSphere yours."
        description="Your profile powers how organizers, exhibitors and attendees see you across every expo."
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <form onSubmit={saveProfile} className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <Avatar src={form.avatar} name={form.name || user?.name} size="2xl" />
                <button
                  type="button"
                  onClick={() => avatarInput.current?.click()}
                  aria-label="Upload profile photo"
                  className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-lg border border-white/15 bg-ink-900 text-zinc-300 shadow-lg transition hover:text-white"
                >
                  {uploading === 'avatar' ? (
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                </button>
                <input
                  ref={avatarInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    upload(event.target.files?.[0], 'avatar');
                    event.target.value = '';
                  }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-white">{user?.name}</h2>
                  <Badge tone={user?.role} dot />
                </div>
                <p className="mt-1 text-[12px] text-zinc-500">
                  {user?.title || roleLabel(user?.role)} · Joined {fmtDate(user?.createdAt, 'MMM yyyy')}
                </p>
                <p className="mt-1 text-[11px] text-zinc-600">
                  JPG, PNG or WebP · square images look best
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="settings-name">
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="settings-name"
                    required
                    minLength={2}
                    maxLength={80}
                    value={form.name}
                    onChange={(event) => set('name', event.target.value)}
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field label="Email" htmlFor="settings-email" hint="Email changes are handled by support.">
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="settings-email"
                    value={user?.email || ''}
                    readOnly
                    className="cursor-not-allowed pl-10 text-zinc-500"
                  />
                </div>
              </Field>

              <Field label="Job title" htmlFor="settings-title">
                <Input
                  id="settings-title"
                  maxLength={100}
                  value={form.title}
                  onChange={(event) => set('title', event.target.value)}
                  placeholder="Head of Partnerships"
                />
              </Field>

              <Field label="Phone" htmlFor="settings-phone">
                <Input
                  id="settings-phone"
                  maxLength={30}
                  value={form.phone}
                  onChange={(event) => set('phone', event.target.value)}
                  placeholder="+1 415 555 0132"
                />
              </Field>

              <Field
                label="Short bio"
                htmlFor="settings-bio"
                className="sm:col-span-2"
                hint={`${form.bio.length}/1200 characters`}
              >
                <Textarea
                  id="settings-bio"
                  rows={4}
                  maxLength={1200}
                  value={form.bio}
                  onChange={(event) => set('bio', event.target.value)}
                  placeholder="What do you work on, and what are you hoping to find at the next expo?"
                />
              </Field>

              <Field
                label="Interests"
                htmlFor="settings-interests"
                className="sm:col-span-2"
                hint="Comma separated. We use these to tune recommendations."
              >
                <Input
                  id="settings-interests"
                  value={form.interests}
                  onChange={(event) => set('interests', event.target.value)}
                  placeholder="Robotics, AI, Climate"
                />
              </Field>
            </div>

            {form.interests.trim() && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {form.interests
                  .split(',')
                  .map((interest) => interest.trim())
                  .filter(Boolean)
                  .slice(0, 12)
                  .map((interest) => (
                    <span key={interest} className="chip text-[10px]">
                      {interest}
                    </span>
                  ))}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
              <p className="text-[10px] text-zinc-600">
                Changes are visible across every expo you join.
              </p>
              <Button type="submit" loading={saving} icon={Save}>
                Save profile
              </Button>
            </div>
          </form>

          {showCompany && (
            <div className="glass rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/12 text-violet-300">
                  <Building2 className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {user?.role === 'organizer' ? 'Organizer brand' : 'Company profile'}
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Used to prefill applications and your public exhibitor presence.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Avatar
                  src={form.companyLogo}
                  name={form.companyName || 'Your company'}
                  size="lg"
                />
                <div>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={uploading === 'companyLogo'}
                    onClick={() => logoInput.current?.click()}
                    icon={Camera}
                  >
                    Upload logo
                  </Button>
                  <input
                    ref={logoInput}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      upload(event.target.files?.[0], 'companyLogo');
                      event.target.value = '';
                    }}
                  />
                  <p className="mt-1.5 text-[10px] text-zinc-600">Or paste a logo URL below.</p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Company name" htmlFor="company-name">
                  <Input
                    id="company-name"
                    value={form.companyName}
                    onChange={(event) => set('companyName', event.target.value)}
                    placeholder="Nova Robotics"
                  />
                </Field>
                <Field label="Website" htmlFor="company-website">
                  <Input
                    id="company-website"
                    value={form.companyWebsite}
                    onChange={(event) => set('companyWebsite', event.target.value)}
                    placeholder="https://nova-robotics.com"
                  />
                </Field>
                <Field label="Category" htmlFor="company-category">
                  <Input
                    id="company-category"
                    value={form.companyCategory}
                    onChange={(event) => set('companyCategory', event.target.value)}
                    placeholder="Robotics & Automation"
                  />
                </Field>
                <Field label="Logo URL" htmlFor="company-logo">
                  <Input
                    id="company-logo"
                    value={form.companyLogo}
                    onChange={(event) => set('companyLogo', event.target.value)}
                    placeholder="https://…"
                  />
                </Field>
                <Field
                  label="What you do"
                  htmlFor="company-description"
                  className="sm:col-span-2"
                >
                  <Textarea
                    id="company-description"
                    rows={3}
                    maxLength={2000}
                    value={form.companyDescription}
                    onChange={(event) => set('companyDescription', event.target.value)}
                    placeholder="We build autonomous warehouse robots…"
                  />
                </Field>
                <Field
                  label="Products"
                  htmlFor="company-products"
                  className="sm:col-span-2"
                  hint="Comma separated."
                >
                  <Input
                    id="company-products"
                    value={form.companyProducts}
                    onChange={(event) => set('companyProducts', event.target.value)}
                    placeholder="Atlas Arm, Fleet OS, Vision Kit"
                  />
                </Field>
              </div>

              <p className="mt-4 text-[10px] text-zinc-600">
                These details are saved when you press “Save profile” above.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400/12 text-cyan-300">
                <Lock className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">Password</h2>
                <p className="text-[11px] text-zinc-500">Keep your account secure.</p>
              </div>
            </div>

            <form onSubmit={changePassword} className="mt-4 space-y-3.5">
              <Field label="Current password" htmlFor="current-password">
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="current-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={passwords.currentPassword}
                    onChange={(event) =>
                      setPasswords((previous) => ({
                        ...previous,
                        currentPassword: event.target.value,
                      }))
                    }
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field label="New password" htmlFor="new-password" hint="At least 8 characters.">
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={passwords.newPassword}
                    onChange={(event) =>
                      setPasswords((previous) => ({
                        ...previous,
                        newPassword: event.target.value,
                      }))
                    }
                    className="pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                    className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>

              <Field label="Confirm new password" htmlFor="confirm-password" error={passwordError}>
                <Input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={passwords.confirm}
                  onChange={(event) =>
                    setPasswords((previous) => ({ ...previous, confirm: event.target.value }))
                  }
                  invalid={Boolean(passwordError)}
                />
              </Field>

              <Button
                type="submit"
                variant="secondary"
                className="w-full"
                loading={changing}
                disabled={!passwords.currentPassword || !passwords.newPassword}
              >
                Update password
              </Button>
            </form>

            <div className="mt-4 flex items-start gap-2 border-t border-white/[0.06] pt-3 text-[10px] leading-relaxed text-zinc-600">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Sessions stay signed in after a password change. Use a unique password.
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white">Account</h2>
            <dl className="mt-3 space-y-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Role</dt>
                <dd>
                  <Badge tone={user?.role} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Status</dt>
                <dd>
                  <Badge tone={user?.status === 'active' ? 'approved' : 'rejected'} dot>
                    {user?.status}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Email</dt>
                <dd className="flex min-w-0 items-center gap-1 truncate text-zinc-300">
                  <AtSign className="h-3 w-3 shrink-0" /> {user?.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Member since</dt>
                <dd className="text-zinc-300">{fmtDate(user?.createdAt, 'MMM d, yyyy')}</dd>
              </div>
            </dl>
            <Link
              to="/app/support"
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-300 hover:text-violet-200"
            >
              Need an email change? Talk to support
              <Compass className="h-3 w-3" />
            </Link>
          </div>

          <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/[0.04] p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-300" /> Profile checklist
            </p>
            <ul className="mt-3 space-y-2 text-[11px]">
              {[
                { label: 'Profile photo', done: Boolean(form.avatar) },
                { label: 'Bio', done: Boolean(form.bio.trim()) },
                { label: 'Interests', done: Boolean(form.interests.trim()) },
                ...(showCompany
                  ? [{ label: 'Company details', done: Boolean(form.companyName.trim()) }]
                  : []),
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-2">
                  <span
                    className={
                      item.done
                        ? 'grid h-4 w-4 place-items-center rounded-full bg-emerald-400/15 text-emerald-300'
                        : 'h-4 w-4 rounded-full border border-white/10'
                    }
                  >
                    {item.done && <Check className="h-2.5 w-2.5" />}
                  </span>
                  <span className={item.done ? 'text-zinc-300' : 'text-zinc-500'}>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
