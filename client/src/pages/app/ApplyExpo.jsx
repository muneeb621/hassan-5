import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  FileText,
  Globe,
  LayoutGrid,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import FloorPlan from '../../components/FloorPlan';
import { Field, Input, Select, Textarea } from '../../components/ui/Field';
import { cn, fmtDate, money } from '../../lib/utils';

const emptyForm = {
  companyName: '',
  contactName: '',
  contactEmail: '',
  phone: '',
  website: '',
  category: '',
  description: '',
  products: '',
  boothSize: 'medium',
  boothHall: 'Main Hall',
};

export default function ApplyExpo() {
  const { expoId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInput = useRef(null);

  const [expo, setExpo] = useState(null);
  const [booths, setBooths] = useState([]);
  const [myApplication, setMyApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [documents, setDocuments] = useState([]);
  const [documentUrl, setDocumentUrl] = useState('');
  const [requestedBooth, setRequestedBooth] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [step, setStep] = useState(1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      api.get(`/expos/${expoId}`),
      api.get(`/booths/expo/${expoId}`),
      user?.role === 'exhibitor' ? api.get('/applications/mine') : Promise.resolve(null),
    ])
      .then(([detailRes, boothsRes, mineRes]) => {
        if (!active) return;
        const detail = detailRes.data.data;
        setExpo(detail.expo);
        setBooths(boothsRes.data.data.booths);

        const existing = mineRes?.data?.data?.applications?.find(
          (application) => String(application.expo?._id) === String(detail.expo._id),
        );
        setMyApplication(existing || null);

        const company = user?.company || {};
        setForm((previous) => ({
          ...previous,
          companyName: company.name || previous.companyName,
          contactName: user?.name || previous.contactName,
          contactEmail: user?.email || previous.contactEmail,
          phone: user?.phone || previous.phone,
          website: company.website || previous.website,
          category: company.category || previous.category,
          description: company.description || previous.description,
          products: (company.products || []).join(', '),
        }));

        const preselected = searchParams.get('booth');
        if (preselected) {
          const booth = boothsRes.data.data.booths.find((item) => String(item._id) === preselected);
          if (booth) setRequestedBooth(booth);
        }
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [expoId]); // eslint-disable-line react-hooks/exhaustive-deps

  const halls = useMemo(
    () => Array.from(new Set(booths.map((booth) => booth.hall).filter(Boolean))),
    [booths],
  );

  const availableBooths = useMemo(
    () => booths.filter((booth) => booth.status === 'available'),
    [booths],
  );

  const hasActiveApplication = myApplication && ['pending', 'approved'].includes(myApplication.status);

  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const selectBooth = (booth) => {
    if (booth.status !== 'available') {
      toast.error('That booth is not available right now.');
      return;
    }
    setRequestedBooth((current) => (current?._id === booth._id ? null : booth));
  };

  const uploadDocument = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Files must be under 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const { data } = await api.post('/uploads', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDocuments((previous) => [...previous, data.data.url]);
      toast.success('Document uploaded');
    } catch (requestError) {
      toast.error(apiError(requestError));
    } finally {
      setUploading(false);
    }
  };

  const addDocumentUrl = () => {
    const value = documentUrl.trim();
    if (!value) return;
    setDocuments((previous) => [...previous, value]);
    setDocumentUrl('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!form.companyName.trim()) {
      setFormError('Add your company name so the organizers know who is applying.');
      setStep(1);
      return;
    }
    if (!form.contactEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      setFormError('Enter a valid contact email.');
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const products = form.products
        .split(/[,\n]/)
        .map((product) => product.trim())
        .filter(Boolean)
        .slice(0, 30);

      const { data } = await api.post('/applications', {
        expo: expo._id,
        companyName: form.companyName.trim(),
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        phone: form.phone.trim(),
        website: form.website.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        products,
        documents,
        boothPreference: {
          size: form.boothSize,
          hall: form.boothHall,
        },
        requestedBooth: requestedBooth?._id || null,
      });

      toast.success('Application submitted — the organizers are on it.');
      setMyApplication(data.data.application);
      navigate('/app/exhibitor/applications');
    } catch (requestError) {
      setFormError(apiError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-56 w-full rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <div className="skeleton h-64 rounded-2xl" />
            <div className="skeleton h-64 rounded-2xl" />
          </div>
          <div className="skeleton h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !expo) {
    return (
      <div className="glass flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-violet-500/10 text-violet-300">
          <Store className="h-6 w-6" />
        </span>
        <h3 className="mt-4 text-base font-semibold text-white">Expo unavailable</h3>
        <p className="mt-2 max-w-sm text-sm text-zinc-500">
          {error || 'This expo may have been removed or applications are closed.'}
        </p>
        <Button as={Link} to="/expos" variant="secondary" className="mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to expos
        </Button>
      </div>
    );
  }

  if (hasActiveApplication) {
    const approved = myApplication.status === 'approved';
    return (
      <div className="space-y-6">
        <Link
          to={`/expos/${expo.slug}`}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {expo.title}
        </Link>

        <div className="glass relative overflow-hidden rounded-3xl p-8 text-center sm:p-12">
          <div className="glow-orb left-1/2 top-0 h-56 w-56 -translate-x-1/2 bg-violet-500/25" />
          <span
            className={cn(
              'relative mx-auto grid h-16 w-16 place-items-center rounded-2xl border',
              approved
                ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
                : 'border-amber-400/25 bg-amber-400/10 text-amber-300',
            )}
          >
            {approved ? <CheckCircle2 className="h-7 w-7" /> : <Loader2 className="h-7 w-7 animate-spin" />}
          </span>
          <h1 className="relative mt-5 font-display text-2xl font-semibold text-white">
            {approved ? 'Your booth is confirmed.' : 'Your application is in review.'}
          </h1>
          <p className="relative mx-auto mt-2 max-w-lg text-sm leading-relaxed text-zinc-400">
            {approved
              ? `You are officially part of ${expo.title}. Head to your booth studio to add products, staff and the story visitors will see.`
              : `The organizers of ${expo.title} are reviewing your company profile. You will get a notification the moment there is a decision.`}
          </p>

          <div className="relative mx-auto mt-6 max-w-md rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-left">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Badge tone={myApplication.status} dot />
                <span className="text-[11px] text-zinc-500">{myApplication.category}</span>
              </div>
              {myApplication.booth?.code && (
                <span className="chip text-[10px]">Booth {myApplication.booth.code}</span>
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-white">{myApplication.companyName}</p>
            <p className="mt-1 text-[11px] text-zinc-500">
              {myApplication.contactEmail} · Applied {fmtDate(myApplication.createdAt, 'MMM d, yyyy')}
            </p>
            {myApplication.reviewNote && (
              <p className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] text-zinc-400">
                <span className="font-semibold text-zinc-300">Note:</span> {myApplication.reviewNote}
              </p>
            )}
          </div>

          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <Button as={Link} to="/app/exhibitor/applications">
              Track application
            </Button>
            {approved && (
              <Button as={Link} to="/app/exhibitor/booth" variant="secondary" icon={Store}>
                Open booth studio
              </Button>
            )}
            <Button as={Link} to={`/expos/${expo.slug}`} variant="ghost">
              View expo
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const completedChecks = [
    form.companyName.trim(),
    form.contactEmail.trim(),
    form.description.trim().length >= 20,
    form.products.trim(),
    requestedBooth || form.boothSize,
  ].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/expos/${expo.slug}`}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {expo.title}
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Applications open
        </span>
      </div>

      <div className="glass relative overflow-hidden rounded-3xl">
        <div className="relative h-36 sm:h-44">
          {expo.coverImage ? (
            <img src={expo.coverImage} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="dot-pattern h-full w-full bg-gradient-to-r from-violet-600/30 via-indigo-700/20 to-cyan-500/15" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/60 to-transparent" />
        </div>
        <div className="relative -mt-12 px-5 pb-6 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={expo.status} dot />
                <span className="chip text-[10px]">{expo.theme}</span>
                <span className="chip text-[10px]">{expo.category}</span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
                Exhibit at {expo.title}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-violet-300" />
                  {fmtDate(expo.startDate, 'MMM d')} – {fmtDate(expo.endDate, 'MMM d, yyyy')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-violet-300" />
                  {[expo.venue?.name, expo.venue?.city].filter(Boolean).join(', ') || 'Venue TBA'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LayoutGrid className="h-3.5 w-3.5 text-violet-300" />
                  {availableBooths.length} booths available
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-right">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Applications</p>
              <p className="text-sm font-semibold text-emerald-300">Open</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <form onSubmit={submit} className="space-y-5">
          <section className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-500/12 text-violet-300">
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">Company profile</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  This is what visitors and organizers see first.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Company name" htmlFor="company-name" className="sm:col-span-2">
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="company-name"
                    required
                    minLength={2}
                    maxLength={140}
                    value={form.companyName}
                    onChange={(event) => set('companyName', event.target.value)}
                    placeholder="Nova Robotics"
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field label="Category" htmlFor="company-category">
                <Input
                  id="company-category"
                  maxLength={80}
                  value={form.category}
                  onChange={(event) => set('category', event.target.value)}
                  placeholder="Robotics & Automation"
                />
              </Field>

              <Field label="Website" htmlFor="company-website">
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="company-website"
                    value={form.website}
                    onChange={(event) => set('website', event.target.value)}
                    placeholder="https://nova-robotics.com"
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field
                label="What will you showcase?"
                htmlFor="company-description"
                className="sm:col-span-2"
                hint="A short, vivid pitch — what visitors will experience at your stand."
              >
                <Textarea
                  id="company-description"
                  rows={4}
                  maxLength={3000}
                  value={form.description}
                  onChange={(event) => set('description', event.target.value)}
                  placeholder="We build autonomous warehouse robots that work alongside people…"
                />
              </Field>

              <Field
                label="Products & innovations"
                htmlFor="company-products"
                className="sm:col-span-2"
                hint="Comma separated. These become tags on your exhibitor profile."
              >
                <Input
                  id="company-products"
                  value={form.products}
                  onChange={(event) => set('products', event.target.value)}
                  placeholder="Atlas Arm, Fleet OS, Vision Kit"
                />
              </Field>
            </div>
          </section>

          <section className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan-400/12 text-cyan-300">
                <UserRound className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">Contact & documents</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Who should the organizers talk to, and what should they review?
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Contact name" htmlFor="contact-name">
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="contact-name"
                    value={form.contactName}
                    onChange={(event) => set('contactName', event.target.value)}
                    placeholder="Lena Park"
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field label="Contact email" htmlFor="contact-email">
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="contact-email"
                    type="email"
                    required
                    value={form.contactEmail}
                    onChange={(event) => set('contactEmail', event.target.value)}
                    placeholder="lena@nova-robotics.com"
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field label="Phone" htmlFor="contact-phone">
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="contact-phone"
                    value={form.phone}
                    onChange={(event) => set('phone', event.target.value)}
                    placeholder="+1 415 555 0132"
                    className="pl-10"
                  />
                </div>
              </Field>

              <Field label="Add a document link" htmlFor="document-url" hint="Pitch deck, catalogue or insurance PDF.">
                <div className="flex gap-2">
                  <Input
                    id="document-url"
                    value={documentUrl}
                    onChange={(event) => setDocumentUrl(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        addDocumentUrl();
                      }
                    }}
                    placeholder="https://…"
                  />
                  <Button variant="secondary" size="md" onClick={addDocumentUrl} aria-label="Add document link">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </Field>
            </div>

            <div className="mt-4 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.05] text-zinc-400">
                    <Upload className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[12px] font-medium text-zinc-200">Upload a file</p>
                    <p className="text-[10px] text-zinc-500">PDF, PNG or JPG · up to 5 MB</p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={uploading}
                  onClick={() => fileInput.current?.click()}
                >
                  Choose file
                </Button>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={uploadDocument}
                />
              </div>

              {documents.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {documents.map((document) => (
                    <span
                      key={document}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-1 pl-2 pr-1 text-[10px] text-zinc-300"
                    >
                      <FileText className="h-3 w-3 text-violet-300" />
                      <a
                        href={document}
                        target="_blank"
                        rel="noreferrer"
                        className="max-w-[150px] truncate hover:text-white"
                      >
                        {document.split('/').pop()}
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          setDocuments((previous) => previous.filter((item) => item !== document))
                        }
                        aria-label={`Remove ${document}`}
                        className="grid h-5 w-5 place-items-center rounded text-zinc-500 hover:bg-white/10 hover:text-red-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-400/12 text-emerald-300">
                  <LayoutGrid className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white">Choose your spot</h2>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    Pick an open booth below, or let the organizers place you.
                  </p>
                </div>
              </div>
              {requestedBooth && (
                <button
                  type="button"
                  onClick={() => setRequestedBooth(null)}
                  className="text-[10px] font-medium text-zinc-500 hover:text-zinc-200"
                >
                  Clear selection
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Preferred size" htmlFor="booth-size">
                <Select
                  id="booth-size"
                  value={form.boothSize}
                  onChange={(event) => set('boothSize', event.target.value)}
                >
                  <option value="small">Small — focused demo</option>
                  <option value="medium">Medium — balanced</option>
                  <option value="large">Large — full showcase</option>
                  <option value="premium">Premium — flagship</option>
                </Select>
              </Field>

              <Field label="Preferred hall" htmlFor="booth-hall">
                <Select
                  id="booth-hall"
                  value={form.boothHall}
                  onChange={(event) => set('boothHall', event.target.value)}
                >
                  {(halls.length ? halls : ['Main Hall']).map((hall) => (
                    <option key={hall} value={hall}>
                      {hall}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {requestedBooth ? (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-3.5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300">
                  <Check className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-white">
                    Booth {requestedBooth.code} · {requestedBooth.hall}
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    {requestedBooth.size} · {requestedBooth.price ? money(requestedBooth.price) : 'Included'}
                  </p>
                </div>
                <Badge tone="available" dot>
                  Held for you
                </Badge>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-3.5 py-3 text-[11px] text-amber-200">
                No specific booth selected — the organizers will assign the best available stand for
                your preferences.
              </div>
            )}

            <div className="mt-4">
              <FloorPlan
                booths={booths}
                selectedId={requestedBooth?._id}
                onSelect={selectBooth}
                title="Live floor plan · pick a booth"
              />
            </div>
          </section>

          {formError && (
            <p className="rounded-xl border border-red-400/25 bg-red-400/[0.07] px-4 py-3 text-xs text-red-300">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <Button as={Link} to={`/expos/${expo.slug}`} variant="ghost">
              Cancel
            </Button>
            <Button type="submit" size="lg" loading={submitting} icon={Sparkles}>
              Submit application
            </Button>
          </div>
        </form>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white">Application strength</h3>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              {completedChecks}/5 signals complete
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all"
                style={{ width: `${(completedChecks / 5) * 100}%` }}
              />
            </div>

            <ul className="mt-4 space-y-2.5">
              {[
                { label: 'Company name', done: Boolean(form.companyName.trim()) },
                { label: 'Valid contact email', done: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim()) },
                { label: 'A vivid description', done: form.description.trim().length >= 20 },
                { label: 'Products listed', done: Boolean(form.products.trim()) },
                { label: 'Booth preference', done: Boolean(requestedBooth || form.boothSize) },
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-2.5 text-[11px]">
                  <span
                    className={cn(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full border',
                      item.done
                        ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                        : 'border-white/10 bg-white/[0.03] text-zinc-600',
                    )}
                  >
                    {item.done ? <Check className="h-3 w-3" /> : <span className="h-1 w-1 rounded-full bg-current" />}
                  </span>
                  <span className={item.done ? 'text-zinc-300' : 'text-zinc-500'}>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white">What happens next</h3>
            <ol className="mt-4 space-y-4">
              {[
                {
                  title: 'Organizer review',
                  copy: 'Your company profile and booth preference are reviewed, usually within two days.',
                },
                {
                  title: 'Booth confirmation',
                  copy: 'Approved applications lock in a stand and unlock your exhibitor studio.',
                },
                {
                  title: 'Showtime',
                  copy: 'Add products and staff, then meet attendees on the live floor.',
                },
              ].map((stepItem, index) => (
                <li key={stepItem.title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-violet-400/25 bg-violet-500/10 text-[10px] font-bold text-violet-200">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[12px] font-medium text-white">{stepItem.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">{stepItem.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/[0.04] p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-violet-300" /> No payment required today
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
              Applications are free. Booth fees, if any, are arranged with the organizer after
              approval.
            </p>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white">Expo snapshot</h3>
            <dl className="mt-3 space-y-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Organizer</dt>
                <dd className="text-right text-zinc-200">{expo.organizer?.name || 'EventSphere'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Booths available</dt>
                <dd className="text-right text-zinc-200">{availableBooths.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Ticket price</dt>
                <dd className="text-right text-zinc-200">
                  {expo.ticketPrice ? money(expo.ticketPrice) : 'Free'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-zinc-500">Expected visitors</dt>
                <dd className="text-right text-zinc-200">{expo.capacity} people</dd>
              </div>
            </dl>
            <Link
              to={`/expos/${expo.slug}`}
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-300 hover:text-violet-200"
            >
              Open the full expo page <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
