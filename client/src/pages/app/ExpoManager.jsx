import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Eye,
  LayoutGrid,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  Radio,
  Settings2,
  Sparkles,
  Store,
  Ticket,
  Trash2,
  TrendingUp,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Tabs from '../../components/ui/Tabs';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import FloorPlan from '../../components/FloorPlan';
import ExpoForm from '../../components/ExpoForm';
import ProgressBar from '../../components/ui/ProgressBar';
import { Field, Input, Select, Textarea } from '../../components/ui/Field';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { StatusDonut, TrendChart, BarMetrics } from '../../components/Charts';
import {
  cn,
  compactNumber,
  downloadText,
  fmtDate,
  fmtDay,
  fmtDateTime,
  fmtTime,
  money,
  relativeTime,
  toDateInput,
} from '../../lib/utils';

const tabs = [
  { value: 'overview', label: 'Overview' },
  { value: 'floor', label: 'Floor plan', icon: LayoutGrid },
  { value: 'applications', label: 'Applications', icon: ClipboardList },
  { value: 'schedule', label: 'Schedule', icon: CalendarDays },
  { value: 'attendees', label: 'Attendees', icon: Users },
  { value: 'analytics', label: 'Analytics', icon: BarChart3 },
  { value: 'settings', label: 'Settings', icon: Settings2 },
];

function StatTile({ icon: Icon, label, value, hint, tone = 'violet' }) {
  const tones = {
    violet: 'bg-violet-500/12 text-violet-300',
    cyan: 'bg-cyan-400/12 text-cyan-300',
    emerald: 'bg-emerald-400/12 text-emerald-300',
    amber: 'bg-amber-400/12 text-amber-300',
  };
  return (
    <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3.5">
      <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', tones[tone])}>
        <Icon className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-lg font-semibold leading-none text-white">{value}</p>
        <p className="mt-1.5 truncate text-[10px] uppercase tracking-wider text-zinc-500">
          {label}
        </p>
        {hint && <p className="mt-0.5 truncate text-[10px] text-zinc-600">{hint}</p>}
      </div>
    </div>
  );
}

function Section({ title, description, action, children, className }) {
  return (
    <div className={cn('glass rounded-2xl', className)}>
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {description && <p className="mt-0.5 text-[11px] text-zinc-500">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function SessionForm({ open, onClose, expoId, session, defaultStart, onSaved }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    track: 'Keynote',
    hall: 'Main Stage',
    capacity: 120,
    startTime: '',
    endTime: '',
    speakerName: '',
    speakerRole: '',
    speakerCompany: '',
    speakerAvatar: '',
    status: 'scheduled',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (session) {
      setForm({
        title: session.title || '',
        description: session.description || '',
        track: session.track || 'Keynote',
        hall: session.hall || 'Main Stage',
        capacity: session.capacity || 120,
        startTime: toDateInput(session.startTime),
        endTime: toDateInput(session.endTime),
        speakerName: session.speaker?.name || '',
        speakerRole: session.speaker?.role || '',
        speakerCompany: session.speaker?.company || '',
        speakerAvatar: session.speaker?.avatar || '',
        status: session.status || 'scheduled',
      });
    } else {
      setForm({
        title: '',
        description: '',
        track: 'Keynote',
        hall: 'Main Stage',
        capacity: 120,
        startTime: defaultStart ? toDateInput(defaultStart) : '',
        endTime: defaultStart
          ? toDateInput(new Date(new Date(defaultStart).getTime() + 60 * 60 * 1000))
          : '',
        speakerName: '',
        speakerRole: '',
        speakerCompany: '',
        speakerAvatar: '',
        status: 'scheduled',
      });
    }
  }, [open, session, defaultStart]);

  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (new Date(form.endTime) <= new Date(form.startTime)) {
      setError('The session must end after it starts.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        track: form.track,
        hall: form.hall,
        capacity: Number(form.capacity) || 1,
        startTime: form.startTime,
        endTime: form.endTime,
        status: form.status,
        speaker: {
          name: form.speakerName.trim(),
          role: form.speakerRole.trim(),
          company: form.speakerCompany.trim(),
          avatar: form.speakerAvatar.trim(),
        },
      };
      if (session) {
        await api.patch(`/sessions/${session._id}`, payload);
        toast.success('Session updated');
      } else {
        await api.post('/sessions', { ...payload, expo: expoId });
        toast.success('Session added to the schedule');
      }
      onSaved?.();
      onClose();
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={session ? 'Edit session' : 'Add a session'}
      description="Schedules update live for every attendee with a saved agenda."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="session-form" loading={saving}>
            {session ? 'Save session' : 'Add session'}
          </Button>
        </>
      }
    >
      <form id="session-form" onSubmit={submit} className="space-y-4">
        <Field label="Title" htmlFor="session-title">
          <Input
            id="session-title"
            required
            minLength={3}
            value={form.title}
            onChange={(event) => set('title', event.target.value)}
            placeholder="The next interface is invisible"
          />
        </Field>
        <Field label="Description" htmlFor="session-description">
          <Textarea
            id="session-description"
            rows={3}
            value={form.description}
            onChange={(event) => set('description', event.target.value)}
            placeholder="What will the audience walk away with?"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Track" htmlFor="session-track">
            <Input
              id="session-track"
              value={form.track}
              onChange={(event) => set('track', event.target.value)}
              placeholder="Keynote"
            />
          </Field>
          <Field label="Hall / room" htmlFor="session-hall">
            <Input
              id="session-hall"
              value={form.hall}
              onChange={(event) => set('hall', event.target.value)}
              placeholder="Main Stage"
            />
          </Field>
          <Field label="Starts" htmlFor="session-start">
            <Input
              id="session-start"
              type="datetime-local"
              required
              value={form.startTime}
              onChange={(event) => set('startTime', event.target.value)}
            />
          </Field>
          <Field label="Ends" htmlFor="session-end">
            <Input
              id="session-end"
              type="datetime-local"
              required
              value={form.endTime}
              onChange={(event) => set('endTime', event.target.value)}
            />
          </Field>
          <Field label="Capacity" htmlFor="session-capacity">
            <Input
              id="session-capacity"
              type="number"
              min={1}
              value={form.capacity}
              onChange={(event) => set('capacity', event.target.value)}
            />
          </Field>
          <Field label="Status" htmlFor="session-status">
            <Select
              id="session-status"
              value={form.status}
              onChange={(event) => set('status', event.target.value)}
            >
              <option value="scheduled">Scheduled</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </Field>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Speaker
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" htmlFor="speaker-name">
              <Input
                id="speaker-name"
                value={form.speakerName}
                onChange={(event) => set('speakerName', event.target.value)}
                placeholder="Dr. Maya Chen"
              />
            </Field>
            <Field label="Role" htmlFor="speaker-role">
              <Input
                id="speaker-role"
                value={form.speakerRole}
                onChange={(event) => set('speakerRole', event.target.value)}
                placeholder="Head of Robotics"
              />
            </Field>
            <Field label="Company" htmlFor="speaker-company">
              <Input
                id="speaker-company"
                value={form.speakerCompany}
                onChange={(event) => set('speakerCompany', event.target.value)}
                placeholder="Nova Robotics"
              />
            </Field>
            <Field label="Avatar URL" htmlFor="speaker-avatar">
              <Input
                id="speaker-avatar"
                value={form.speakerAvatar}
                onChange={(event) => set('speakerAvatar', event.target.value)}
                placeholder="https://…"
              />
            </Field>
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-red-400/25 bg-red-400/[0.07] px-4 py-3 text-xs text-red-300">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

function AddBoothModal({ open, onClose, expoId, count, onSaved }) {
  const [form, setForm] = useState({
    code: '',
    hall: 'Main Hall',
    size: 'medium',
    price: 2500,
    description: '',
    features: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      code: `A-${String(count + 1).padStart(2, '0')}`,
      hall: 'Main Hall',
      size: 'medium',
      price: 2500,
      description: '',
      features: '',
    });
  }, [open, count]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const index = count;
      await api.post(`/booths/expo/${expoId}`, {
        code: form.code.trim().toUpperCase(),
        hall: form.hall.trim(),
        size: form.size,
        price: Number(form.price) || 0,
        description: form.description.trim(),
        features: form.features
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        position: {
          x: (index * 2) % 12,
          y: Math.floor((index * 2) / 12) * 2,
          w: 2,
          h: 2,
        },
      });
      toast.success(`Booth ${form.code} added`);
      onSaved?.();
      onClose();
    } catch (requestError) {
      setError(apiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a booth"
      description="It appears instantly on the live floor plan."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="booth-form" loading={saving} icon={Plus}>
            Add booth
          </Button>
        </>
      }
    >
      <form id="booth-form" onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Booth code" htmlFor="booth-code">
            <Input
              id="booth-code"
              required
              value={form.code}
              onChange={(event) => setForm({ ...form, code: event.target.value })}
              placeholder="A-12"
            />
          </Field>
          <Field label="Hall" htmlFor="booth-hall">
            <Input
              id="booth-hall"
              value={form.hall}
              onChange={(event) => setForm({ ...form, hall: event.target.value })}
              placeholder="Main Hall"
            />
          </Field>
          <Field label="Size" htmlFor="booth-size">
            <Select
              id="booth-size"
              value={form.size}
              onChange={(event) => setForm({ ...form, size: event.target.value })}
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="premium">Premium</option>
            </Select>
          </Field>
          <Field label="Price (USD)" htmlFor="booth-price">
            <Input
              id="booth-price"
              type="number"
              min={0}
              value={form.price}
              onChange={(event) => setForm({ ...form, price: event.target.value })}
            />
          </Field>
        </div>
        <Field label="Description" htmlFor="booth-description">
          <Textarea
            id="booth-description"
            rows={3}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Corner stand beside the main stage entrance."
          />
        </Field>
        <Field label="Features" htmlFor="booth-features" hint="Comma separated.">
          <Input
            id="booth-features"
            value={form.features}
            onChange={(event) => setForm({ ...form, features: event.target.value })}
            placeholder="Power, Wi-Fi, Corner unit"
          />
        </Field>
        {error && (
          <p className="rounded-xl border border-red-400/25 bg-red-400/[0.07] px-4 py-3 text-xs text-red-300">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

export default function ExpoManager() {
  const { id } = useParams();
  const { user, socket } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';

  const [detail, setDetail] = useState(null);
  const [booths, setBooths] = useState([]);
  const [applications, setApplications] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [registrations, setRegistrations] = useState({ items: [], pagination: null });
  const [regPage, setRegPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [boothDraft, setBoothDraft] = useState(null);
  const [savingBooth, setSavingBooth] = useState(false);
  const [addBoothOpen, setAddBoothOpen] = useState(false);
  const [editExpoOpen, setEditExpoOpen] = useState(false);
  const [sessionModal, setSessionModal] = useState({ open: false, session: null });
  const [reviewing, setReviewing] = useState(null);
  const [decision, setDecision] = useState('approved');
  const [reviewNote, setReviewNote] = useState('');
  const [reviewBooth, setReviewBooth] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [appFilter, setAppFilter] = useState('pending');

  const setTab = (value) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', value);
    setSearchParams(next, { replace: true });
  };

  const loadStatic = () => {
    setLoading(true);
    Promise.allSettled([
      api.get(`/expos/${id}`),
      api.get(`/booths/expo/${id}`),
      api.get(`/sessions/expo/${id}`),
      api.get(`/applications?expo=${id}&limit=50`),
      api.get(`/analytics/expos/${id}`),
    ]).then(([detailRes, boothsRes, sessionsRes, appsRes, analyticsRes]) => {
      if (detailRes.status === 'fulfilled') setDetail(detailRes.value.data.data);
      if (boothsRes.status === 'fulfilled') setBooths(boothsRes.value.data.data.booths);
      if (sessionsRes.status === 'fulfilled') setSessions(sessionsRes.value.data.data.sessions);
      if (appsRes.status === 'fulfilled') setApplications(appsRes.value.data.data.items);
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value.data.data);
      if (detailRes.status === 'rejected') toast.error(apiError(detailRes.reason));
      setLoading(false);
    });
  };

  useEffect(loadStatic, [id]);

  useEffect(() => {
    let active = true;
    api
      .get(`/registrations/expo/${id}`, { params: { page: regPage, limit: 10 } })
      .then((response) => {
        if (active) setRegistrations(response.data.data);
      })
      .catch(() => {})
    return () => {
      active = false;
    };
  }, [id, regPage]);

  useEffect(() => {
    if (!socket || !detail?.expo?._id) return undefined;
    const expoId = detail.expo._id;
    socket.emit('join:expo', expoId);
    const refreshBooths = () =>
      api.get(`/booths/expo/${id}`).then((res) => setBooths(res.data.data.booths)).catch(() => {});
    const refreshApps = () =>
      api.get(`/applications?expo=${id}&limit=50`).then((res) => setApplications(res.data.data.items)).catch(() => {});
    const refreshSessions = () =>
      api.get(`/sessions/expo/${id}`).then((res) => setSessions(res.data.data.sessions)).catch(() => {});
    socket.on('booth:updated', refreshBooths);
    socket.on('application:updated', refreshApps);
    socket.on('schedule:updated', refreshSessions);
    return () => {
      socket.emit('leave:expo', expoId);
      socket.off('booth:updated', refreshBooths);
      socket.off('application:updated', refreshApps);
      socket.off('schedule:updated', refreshSessions);
    };
  }, [socket, detail?.expo?._id, id]);

  const expo = detail?.expo;
  const stats = detail?.stats;

  useEffect(() => {
    if (!selectedBooth) {
      setBoothDraft(null);
      return;
    }
    const fresh = booths.find((booth) => booth._id === selectedBooth._id) || selectedBooth;
    setBoothDraft({
      code: fresh.code || '',
      hall: fresh.hall || 'Main Hall',
      size: fresh.size || 'medium',
      price: fresh.price || 0,
      status: fresh.status === 'allocated' || fresh.status === 'pending' ? fresh.status : fresh.status || 'available',
      description: fresh.description || '',
      features: (fresh.features || []).join(', '),
      position: fresh.position || { x: 0, y: 0, w: 2, h: 2 },
    });
  }, [selectedBooth, booths]);

  const pendingApplications = useMemo(
    () => applications.filter((application) => application.status === 'pending'),
    [applications],
  );

  const filteredApplications = useMemo(
    () => (appFilter ? applications.filter((application) => application.status === appFilter) : applications),
    [applications, appFilter],
  );

  const sessionsByDay = useMemo(() => {
    const groups = new Map();
    sessions.forEach((session) => {
      const key = fmtDate(session.startTime, 'yyyy-MM-dd');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(session);
    });
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [sessions]);

  const saveBooth = async () => {
    if (!selectedBooth || !boothDraft) return;
    setSavingBooth(true);
    try {
      const payload = {
        code: boothDraft.code.trim().toUpperCase(),
        hall: boothDraft.hall.trim(),
        size: boothDraft.size,
        price: Number(boothDraft.price) || 0,
        description: boothDraft.description.trim(),
        features: boothDraft.features
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        position: boothDraft.position,
      };
      if (boothDraft.status === 'available') payload.status = 'available';
      if (boothDraft.status === 'blocked') payload.status = 'blocked';
      const { data } = await api.patch(`/booths/${selectedBooth._id}`, payload);
      setBooths((previous) =>
        previous.map((booth) => (booth._id === selectedBooth._id ? data.data.booth : booth)),
      );
      toast.success('Booth updated');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSavingBooth(false);
    }
  };

  const deleteBooth = async () => {
    if (!selectedBooth) return;
    if (!window.confirm(`Delete booth ${selectedBooth.code}? This cannot be undone.`)) return;
    try {
      await api.delete(`/booths/${selectedBooth._id}`);
      setBooths((previous) => previous.filter((booth) => booth._id !== selectedBooth._id));
      setSelectedBooth(null);
      toast.success('Booth deleted');
    } catch (error) {
      toast.error(apiError(error));
    }
  };

  const openReview = (application) => {
    setReviewing(application);
    setDecision('approved');
    setReviewNote('');
    setReviewBooth(application.requestedBooth?._id || '');
  };

  const submitReview = async () => {
    if (!reviewing) return;
    setReviewSaving(true);
    try {
      const payload = { status: decision, reviewNote: reviewNote.trim() };
      if (decision === 'approved' && reviewBooth) payload.booth = reviewBooth;
      await api.patch(`/applications/${reviewing._id}/review`, payload);
      toast.success(`Application ${decision}`);
      setReviewing(null);
      loadStatic();
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setReviewSaving(false);
    }
  };

  const changeStatus = async (status) => {
    try {
      const { data } = await api.patch(`/expos/${id}/status`, { status });
      setDetail((previous) => ({ ...previous, expo: { ...previous.expo, status: data.data.expo.status } }));
      toast.success(`Expo is now ${status}`);
    } catch (error) {
      toast.error(apiError(error));
    }
  };

  const exportAttendees = () => {
    const rows = [
      ['Name', 'Email', 'Ticket', 'Reference', 'Status', 'Registered'],
      ...registrations.items.map((item) => [
        `"${(item.attendee?.name || '').replace(/"/g, '""')}"`,
        item.attendee?.email || '',
        item.ticketType,
        item.reference,
        item.status,
        fmtDate(item.createdAt, 'yyyy-MM-dd HH:mm'),
      ]),
    ];
    downloadText(`attendees-${expo?.slug || 'expo'}.csv`, rows.map((row) => row.join(',')).join('\n'));
    toast.success('Attendee list exported');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-48 w-full rounded-2xl" />
        <div className="grid gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-[76px] rounded-2xl" />
          ))}
        </div>
        <SkeletonRows rows={5} />
      </div>
    );
  }

  if (!expo) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Expo not found"
        description="It may have been deleted, or you may not have access to it."
        action={
          <Button as={Link} to="/app/admin/expos" variant="secondary">
            <ArrowLeft className="h-4 w-4" /> Back to expo studio
          </Button>
        }
      />
    );
  }

  const occupancy = stats?.total ? Math.round(((stats.allocated || 0) / stats.total) * 100) : 0;
  const isPast = ['completed', 'cancelled'].includes(expo.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/app/admin/expos"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Expo studio
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button as={Link} to={`/expos/${expo.slug}`} variant="secondary" size="sm" icon={ExternalLinkIcon}>
            View public page
          </Button>
          <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEditExpoOpen(true)}>
            Edit details
          </Button>
        </div>
      </div>

      <div className="glass relative overflow-hidden rounded-3xl">
        <div className="relative h-32 sm:h-40">
          {expo.coverImage ? (
            <img src={expo.coverImage} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="dot-pattern h-full w-full bg-gradient-to-r from-violet-600/30 via-indigo-700/20 to-cyan-500/15" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/50 to-transparent" />
        </div>
        <div className="relative -mt-10 px-5 pb-5 sm:px-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={expo.status} dot />
                <span className="chip text-[10px]">{expo.theme}</span>
                <span className="chip text-[10px]">{expo.category}</span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
                {expo.title}
              </h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-violet-300" />
                  {fmtDate(expo.startDate, 'MMM d')} – {fmtDate(expo.endDate, 'MMM d, yyyy')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-violet-300" />
                  {[expo.venue?.name, expo.venue?.city].filter(Boolean).join(', ') || 'Venue TBA'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-violet-300" />
                  {stats?.registrationCount || 0} attending
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {expo.status === 'draft' && (
                <Button size="sm" variant="success" onClick={() => changeStatus('published')}>
                  Publish expo
                </Button>
              )}
              {expo.status === 'published' && (
                <Button size="sm" onClick={() => changeStatus('live')}>
                  Go live
                </Button>
              )}
              {expo.status === 'live' && (
                <Button size="sm" variant="secondary" onClick={() => changeStatus('completed')}>
                  Mark completed
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          icon={Ticket}
          label="Registrations"
          value={stats?.registrationCount || 0}
          hint={`${expo.capacity || 0} capacity`}
        />
        <StatTile
          icon={LayoutGrid}
          label="Floor occupancy"
          value={`${occupancy}%`}
          hint={`${stats?.allocated || 0}/${stats?.total || 0} booths`}
          tone="cyan"
        />
        <StatTile
          icon={ClipboardList}
          label="Pending applications"
          value={pendingApplications.length}
          hint={`${applications.length} total applications`}
          tone="amber"
        />
        <StatTile
          icon={BarChart3}
          label="Booth revenue"
          value={money(analytics?.stats?.revenue || 0)}
          hint={`${stats?.sessionCount ?? sessions.length} sessions`}
          tone="emerald"
        />
      </div>

      <Tabs value={tab} onChange={setTab} tabs={tabs} />

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <div className="space-y-5">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white">About this expo</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {expo.description || 'No description yet.'}
              </p>
              {expo.highlights?.length > 0 && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {expo.highlights.map((highlight) => (
                    <div
                      key={highlight}
                      className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[12px] text-zinc-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      {highlight}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Section
              title="Recent applications"
              description="Approve to assign a booth instantly"
              action={
                <Button variant="ghost" size="xs" onClick={() => setTab('applications')}>
                  Open inbox
                </Button>
              }
            >
              {applications.length === 0 ? (
                <p className="py-6 text-center text-sm text-zinc-500">No applications yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {applications.slice(0, 5).map((application) => (
                    <div
                      key={application._id}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                    >
                      <Avatar
                        src={application.exhibitor?.avatar}
                        name={application.companyName}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-white">
                          {application.companyName}
                        </p>
                        <p className="truncate text-[10px] text-zinc-500">
                          {application.category} · {relativeTime(application.createdAt)}
                        </p>
                      </div>
                      <Badge tone={application.status} dot />
                      {application.status === 'pending' && (
                        <Button size="xs" variant="secondary" onClick={() => openReview(application)}>
                          Review
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>

          <div className="space-y-5">
            <div className="glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-white">Floor at a glance</h3>
              <div className="mt-4 flex items-end justify-between">
                <p className="font-display text-3xl font-semibold text-white">{occupancy}%</p>
                <p className="text-[11px] text-zinc-500">
                  {stats?.allocated || 0} of {stats?.total || 0}
                </p>
              </div>
              <ProgressBar value={occupancy} className="mt-2" />
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px]">
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] py-2">
                  <p className="text-sm font-semibold text-emerald-300">{stats?.available || 0}</p>
                  <p className="text-zinc-500">Available</p>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] py-2">
                  <p className="text-sm font-semibold text-amber-300">{stats?.pending || 0}</p>
                  <p className="text-zinc-500">On hold</p>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] py-2">
                  <p className="text-sm font-semibold text-violet-300">{stats?.allocated || 0}</p>
                  <p className="text-zinc-500">Allocated</p>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4 w-full"
                icon={LayoutGrid}
                onClick={() => setTab('floor')}
              >
                Open floor designer
              </Button>
            </div>

            <div className="glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-white">Quick actions</h3>
              <div className="mt-3 space-y-2">
                {[
                  { label: 'Add a booth', icon: Plus, onClick: () => { setTab('floor'); setAddBoothOpen(true); } },
                  { label: 'Add a session', icon: CalendarDays, onClick: () => setSessionModal({ open: true, session: null }) },
                  { label: 'Review applications', icon: ClipboardList, onClick: () => setTab('applications') },
                  { label: 'Export attendees', icon: Download, onClick: () => setTab('attendees') },
                ].map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left text-[12px] text-zinc-300 transition hover:border-white/10 hover:bg-white/[0.04] hover:text-white"
                  >
                    <action.icon className="h-3.5 w-3.5 text-violet-300" />
                    {action.label}
                    <ArrowUpRight className="ml-auto h-3 w-3 text-zinc-600" />
                  </button>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/[0.04] p-5">
              <div className="glow-orb -right-8 -top-10 h-24 w-24 bg-violet-500/30" />
              <p className="relative text-sm font-semibold text-white">Live by design</p>
              <p className="relative mt-1 text-[12px] leading-relaxed text-zinc-400">
                Booth changes, approvals and session edits broadcast to every open visitor in
                real time.
              </p>
              <span className="relative mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                <Radio className="h-3 w-3" /> Connected
              </span>
            </div>
          </div>
        </div>
      )}

      {/* FLOOR */}
      {tab === 'floor' && (
        <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
          <FloorPlan
            booths={booths}
            selectedId={selectedBooth?._id}
            onSelect={setSelectedBooth}
            adminMode
            onAdd={() => setAddBoothOpen(true)}
            title="Floor designer"
          />

          <div className="space-y-4">
            {selectedBooth && boothDraft ? (
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                      Editing booth
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-white">
                      {selectedBooth.code}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBooth(null)}
                    aria-label="Close booth editor"
                    className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {selectedBooth.exhibitor && (
                  <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-violet-400/20 bg-violet-500/[0.07] p-3">
                    <Avatar
                      src={selectedBooth.exhibitor.company?.logo || selectedBooth.exhibitor.avatar}
                      name={selectedBooth.exhibitor.company?.name || selectedBooth.exhibitor.name}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-white">
                        {selectedBooth.exhibitor.company?.name || selectedBooth.exhibitor.name}
                      </p>
                      <p className="truncate text-[10px] text-zinc-500">
                        {selectedBooth.views || 0} profile views
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-4 grid gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Code" htmlFor="edit-code">
                      <Input
                        id="edit-code"
                        value={boothDraft.code}
                        onChange={(event) =>
                          setBoothDraft({ ...boothDraft, code: event.target.value })
                        }
                      />
                    </Field>
                    <Field label="Hall" htmlFor="edit-hall">
                      <Input
                        id="edit-hall"
                        value={boothDraft.hall}
                        onChange={(event) =>
                          setBoothDraft({ ...boothDraft, hall: event.target.value })
                        }
                      />
                    </Field>
                    <Field label="Size" htmlFor="edit-size">
                      <Select
                        id="edit-size"
                        value={boothDraft.size}
                        onChange={(event) =>
                          setBoothDraft({ ...boothDraft, size: event.target.value })
                        }
                      >
                        <option value="small">Small</option>
                        <option value="medium">Medium</option>
                        <option value="large">Large</option>
                        <option value="premium">Premium</option>
                      </Select>
                    </Field>
                    <Field label="Price" htmlFor="edit-price">
                      <Input
                        id="edit-price"
                        type="number"
                        min={0}
                        value={boothDraft.price}
                        onChange={(event) =>
                          setBoothDraft({ ...boothDraft, price: event.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <Field label="Availability" htmlFor="edit-status">
                    <Select
                      id="edit-status"
                      value={boothDraft.status}
                      onChange={(event) =>
                        setBoothDraft({ ...boothDraft, status: event.target.value })
                      }
                      disabled={['allocated', 'pending'].includes(selectedBooth.status)}
                    >
                      <option value="available">Available</option>
                      <option value="blocked">Blocked</option>
                      {selectedBooth.status === 'allocated' && (
                        <option value="allocated">Allocated (locked)</option>
                      )}
                      {selectedBooth.status === 'pending' && (
                        <option value="pending">On hold (locked)</option>
                      )}
                    </Select>
                  </Field>

                  <Field label="Description" htmlFor="edit-description">
                    <Textarea
                      id="edit-description"
                      rows={3}
                      value={boothDraft.description}
                      onChange={(event) =>
                        setBoothDraft({ ...boothDraft, description: event.target.value })
                      }
                    />
                  </Field>
                  <Field label="Features" htmlFor="edit-features" hint="Comma separated.">
                    <Input
                      id="edit-features"
                      value={boothDraft.features}
                      onChange={(event) =>
                        setBoothDraft({ ...boothDraft, features: event.target.value })
                      }
                    />
                  </Field>

                  <div className="grid grid-cols-4 gap-2">
                    {['x', 'y', 'w', 'h'].map((axis) => (
                      <Field key={axis} label={axis.toUpperCase()} htmlFor={`pos-${axis}`}>
                        <Input
                          id={`pos-${axis}`}
                          type="number"
                          min={axis === 'w' || axis === 'h' ? 1 : 0}
                          value={boothDraft.position[axis]}
                          onChange={(event) =>
                            setBoothDraft({
                              ...boothDraft,
                              position: {
                                ...boothDraft.position,
                                [axis]: Number(event.target.value) || 0,
                              },
                            })
                          }
                          className="px-2 text-center text-xs"
                        />
                      </Field>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button size="sm" className="flex-1" loading={savingBooth} onClick={saveBooth}>
                    Save booth
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-300 hover:border-red-400/30 hover:bg-red-500/10"
                    onClick={deleteBooth}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                {['allocated', 'pending'].includes(selectedBooth.status) && (
                  <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">
                    Set availability to “Available” to release this booth from its current
                    exhibitor or hold.
                  </p>
                )}
              </div>
            ) : (
              <div className="glass flex min-h-[260px] flex-col items-center justify-center rounded-2xl p-6 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-violet-500/10 text-violet-300">
                  <LayoutGrid className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-white">Select a booth to edit</h3>
                <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-zinc-500">
                  Adjust hall, size, price and grid position. Your changes hit the live floor plan
                  instantly.
                </p>
                <Button size="sm" variant="secondary" className="mt-4" icon={Plus} onClick={() => setAddBoothOpen(true)}>
                  Add a booth
                </Button>
              </div>
            )}

            <div className="glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-white">Booth inventory</h3>
              <div className="mt-3 max-h-[280px] space-y-1.5 overflow-y-auto pr-1">
                {booths.map((booth) => (
                  <button
                    key={booth._id}
                    type="button"
                    onClick={() => setSelectedBooth(booth)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[11px] transition',
                      selectedBooth?._id === booth._id
                        ? 'border-violet-400/30 bg-violet-500/10 text-white'
                        : 'border-white/[0.05] bg-white/[0.02] text-zinc-400 hover:border-white/15',
                    )}
                  >
                    <span className="w-12 shrink-0 font-mono text-[10px] font-semibold text-zinc-200">
                      {booth.code}
                    </span>
                    <span className="flex-1 truncate text-[10px] text-zinc-500">
                      {booth.exhibitor?.company?.name || booth.exhibitor?.name || booth.hall}
                    </span>
                    <Badge tone={booth.status} className="px-1.5 py-0 text-[9px]" />
                  </button>
                ))}
                {booths.length === 0 && (
                  <p className="py-4 text-center text-xs text-zinc-500">No booths yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* APPLICATIONS */}
      {tab === 'applications' && (
        <div className="space-y-4">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {[
              { value: 'pending', label: 'Pending', count: pendingApplications.length },
              { value: 'approved', label: 'Approved', count: applications.filter((a) => a.status === 'approved').length },
              { value: 'rejected', label: 'Rejected', count: applications.filter((a) => a.status === 'rejected').length },
              { value: '', label: 'All', count: applications.length },
            ].map((filter) => (
              <button
                key={filter.value || 'all'}
                type="button"
                onClick={() => setAppFilter(filter.value)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition',
                  appFilter === filter.value
                    ? 'bg-white/[0.09] text-white'
                    : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200',
                )}
              >
                {filter.label}
                <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-500">
                  {filter.count}
                </span>
              </button>
            ))}
          </div>

          {filteredApplications.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Nothing in this queue"
              description="When exhibitors apply, their requests appear here with everything needed for a decision."
            />
          ) : (
            <div className="space-y-3">
              {filteredApplications.map((application) => (
                <article key={application._id} className="glass rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <Avatar
                        src={application.exhibitor?.avatar}
                        name={application.companyName}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-[14px] font-semibold text-white">
                            {application.companyName}
                          </h3>
                          <Badge tone={application.status} dot />
                          <span className="chip text-[10px]">{application.category}</span>
                        </div>
                        <p className="mt-1 truncate text-[11px] text-zinc-500">
                          {application.contactName} · {application.contactEmail}
                        </p>
                        <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-zinc-400">
                          {application.description || 'No description provided.'}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(application.products || []).slice(0, 4).map((product) => (
                            <span key={product} className="chip text-[10px]">
                              {product}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 lg:w-[200px]">
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px]">
                        <p className="flex justify-between">
                          <span className="text-zinc-500">Requested</span>
                          <span className="text-zinc-200">
                            {application.requestedBooth?.code || 'Any'}
                          </span>
                        </p>
                        <p className="mt-1 flex justify-between">
                          <span className="text-zinc-500">Assigned</span>
                          <span className="text-zinc-200">{application.booth?.code || '—'}</span>
                        </p>
                        <p className="mt-1 flex justify-between">
                          <span className="text-zinc-500">Applied</span>
                          <span className="text-zinc-200">{relativeTime(application.createdAt)}</span>
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={application.status === 'pending' ? 'primary' : 'secondary'}
                        onClick={() => openReview(application)}
                      >
                        {application.status === 'pending' ? 'Review & decide' : 'Review again'}
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SCHEDULE */}
      {tab === 'schedule' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">Schedule</h2>
              <p className="mt-1 text-xs text-zinc-500">
                {sessions.length} sessions across {sessionsByDay.length} days
              </p>
            </div>
            <Button icon={Plus} size="sm" onClick={() => setSessionModal({ open: true, session: null })}>
              Add session
            </Button>
          </div>

          {sessionsByDay.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="The schedule is a blank canvas"
              description="Add keynotes, panels and workshops. Attendees can reserve seats the moment you publish."
              action={
                <Button size="sm" icon={Plus} onClick={() => setSessionModal({ open: true, session: null })}>
                  Add your first session
                </Button>
              }
            />
          ) : (
            sessionsByDay.map(([day, daySessions], index) => (
              <div key={day}>
                <div className="mb-3 flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-[11px] font-bold text-violet-200">
                    D{index + 1}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{fmtDay(daySessions[0].startTime)}</h3>
                    <p className="text-[11px] text-zinc-500">{daySessions.length} sessions</p>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {daySessions.map((session) => (
                    <div
                      key={session._id}
                      className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex w-[104px] shrink-0 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 sm:flex-col sm:items-start sm:gap-0.5">
                        <span className="text-sm font-semibold text-white">{fmtTime(session.startTime)}</span>
                        <span className="text-[10px] text-zinc-500">to {fmtTime(session.endTime)}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={session.status} dot />
                          <span className="chip text-[10px]">{session.track}</span>
                          <span className="text-[10px] text-zinc-500">{session.hall}</span>
                        </div>
                        <p className="mt-1.5 truncate text-[13px] font-semibold text-white">
                          {session.title}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                          {session.speaker?.name || 'Speaker TBA'} ·{' '}
                          {session.registrationCount ?? session.attendees?.length ?? 0}/
                          {session.capacity} seats
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          size="xs"
                          variant="secondary"
                          icon={Pencil}
                          onClick={() => setSessionModal({ open: true, session })}
                        >
                          Edit
                        </Button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete “${session.title}”?`)) return;
                            try {
                              await api.delete(`/sessions/${session._id}`);
                              setSessions((previous) =>
                                previous.filter((item) => item._id !== session._id),
                              );
                              toast.success('Session deleted');
                            } catch (error) {
                              toast.error(apiError(error));
                            }
                          }}
                          aria-label={`Delete ${session.title}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-zinc-500 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ATTENDEES */}
      {tab === 'attendees' && (
        <div className="glass overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Attendees</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                {registrations.pagination?.total || 0} registered attendees
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              icon={Download}
              onClick={exportAttendees}
              disabled={registrations.items.length === 0}
            >
              Export CSV
            </Button>
          </div>

          {registrations.items.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon={Users}
                title="No registrations yet"
                description="Publish the expo and share the public page to start filling the room."
                className="border-0 bg-transparent"
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                      <th className="px-5 py-3 font-semibold">Attendee</th>
                      <th className="px-5 py-3 font-semibold">Ticket</th>
                      <th className="px-5 py-3 font-semibold">Reference</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {registrations.items.map((registration) => (
                      <tr key={registration._id} className="transition hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              src={registration.attendee?.avatar}
                              name={registration.attendee?.name}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[12px] font-medium text-zinc-100">
                                {registration.attendee?.name}
                              </p>
                              <p className="truncate text-[10px] text-zinc-500">
                                {registration.attendee?.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="chip text-[10px] capitalize">{registration.ticketType}</span>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-[10px] tracking-wider text-zinc-500">
                          {registration.reference}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge tone={registration.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right text-[10px] text-zinc-500">
                          {fmtDate(registration.createdAt, 'MMM d, h:mm a')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3">
                <p className="text-[11px] text-zinc-500">
                  Page {registrations.pagination?.page || 1} of {registrations.pagination?.pages || 1}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={regPage <= 1}
                    onClick={() => setRegPage((value) => value - 1)}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={!registrations.pagination?.hasNext}
                    onClick={() => setRegPage((value) => value + 1)}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              icon={Ticket}
              label="Registrations"
              value={analytics?.stats?.registrations ?? 0}
              hint={`${analytics?.stats?.views || 0} page views`}
            />
            <StatTile
              icon={LayoutGrid}
              label="Occupancy"
              value={`${analytics?.stats?.occupancyRate || 0}%`}
              hint={`${analytics?.stats?.allocatedBooths || 0} allocated booths`}
              tone="cyan"
            />
            <StatTile
              icon={CalendarDays}
              label="Session seats"
              value={analytics?.stats?.sessionRegistrations ?? 0}
              hint={`${analytics?.stats?.sessions || 0} sessions`}
              tone="amber"
            />
            <StatTile
              icon={TrendingUp}
              label="Revenue"
              value={money(analytics?.stats?.revenue || 0)}
              hint="Allocated booth value"
              tone="emerald"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
            <div className="glass rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-white">Registration velocity</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">Last 14 days</p>
              <TrendChart
                data={(analytics?.registrationsTrend || []).map((point) => ({
                  ...point,
                  applications: 0,
                }))}
                keys={['registrations']}
                className="mt-4"
              />
            </div>
            <div className="glass rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-white">Booth status</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">Live floor mix</p>
              <StatusDonut data={analytics?.boothStatus || []} height={240} />
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="glass rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-white">Session demand</h2>
              <div className="mt-4 space-y-3">
                {(analytics?.sessions || []).slice(0, 7).map((session) => (
                  <div key={session._id}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-[12px] text-zinc-200">{session.title}</p>
                      <span className="shrink-0 text-[10px] text-zinc-500">
                        {session.registrationCount}/{session.capacity}
                      </span>
                    </div>
                    <ProgressBar
                      value={session.capacity ? (session.registrationCount / session.capacity) * 100 : 0}
                      className="mt-1.5"
                    />
                  </div>
                ))}
                {(analytics?.sessions || []).length === 0 && (
                  <p className="py-6 text-center text-sm text-zinc-500">No sessions yet.</p>
                )}
              </div>
            </div>

            <div className="glass rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-white">Top booths by views</h2>
              <div className="mt-4 space-y-2.5">
                {(analytics?.topBooths || []).map((booth) => (
                  <div
                    key={booth._id}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-2.5"
                  >
                    <span className="grid h-8 w-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-[10px] font-semibold text-zinc-200">
                      {booth.code}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium text-zinc-100">
                        {booth.exhibitor?.company?.name || booth.exhibitor?.name || 'Open booth'}
                      </p>
                      <p className="truncate text-[10px] text-zinc-500">
                        {booth.hall} · {booth.size}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                      <Eye className="h-3 w-3" /> {booth.views || 0}
                    </span>
                  </div>
                ))}
                {(analytics?.topBooths || []).length === 0 && (
                  <p className="py-6 text-center text-sm text-zinc-500">No booth views yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white">Expo details</h2>
            <p className="mt-1 text-sm text-zinc-500">
              These details power the public page, search results and notifications.
            </p>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ['Title', expo.title],
                ['Tagline', expo.tagline || '—'],
                ['Theme', expo.theme],
                ['Category', expo.category],
                ['Dates', `${fmtDate(expo.startDate)} – ${fmtDate(expo.endDate)}`],
                ['Venue', [expo.venue?.name, expo.venue?.city].filter(Boolean).join(', ') || '—'],
                ['Capacity', `${expo.capacity} people`],
                ['Ticket price', expo.ticketPrice > 0 ? money(expo.ticketPrice) : 'Free'],
                ['Website', expo.website || '—'],
                ['Slug', `/expos/${expo.slug}`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                  <dt className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</dt>
                  <dd className="mt-1 truncate text-[12px] text-zinc-200">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button size="sm" icon={Pencil} onClick={() => setEditExpoOpen(true)}>
                Edit details
              </Button>
              <Button as={Link} to={`/expos/${expo.slug}`} variant="secondary" size="sm" icon={ArrowUpRight}>
                Public page
              </Button>
            </div>
          </div>

          <div className="space-y-5">
            <div className="glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-white">Status</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                Draft is private. Published accepts registrations. Live broadcasts the now.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {['draft', 'published', 'live', 'completed'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => changeStatus(status)}
                    className={cn(
                      'rounded-xl border px-3 py-2.5 text-[11px] font-medium capitalize transition',
                      expo.status === status
                        ? 'border-violet-400/40 bg-violet-500/15 text-violet-100'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white',
                    )}
                  >
                    {status}
                  </button>
                ))}
              </div>
              {isPast && (
                <p className="mt-3 rounded-lg border border-sky-400/20 bg-sky-400/[0.06] px-3 py-2 text-[11px] text-sky-200">
                  This expo is archived. It remains visible in the public archive.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-red-400/20 bg-red-500/[0.04] p-5">
              <h3 className="text-sm font-semibold text-red-200">Danger zone</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Deleting removes the expo, its booths, applications, sessions and registrations.
              </p>
              <Button
                variant="danger"
                size="sm"
                className="mt-4"
                icon={Trash2}
                onClick={async () => {
                  if (!window.confirm('Delete this expo and all related data?')) return;
                  try {
                    await api.delete(`/expos/${expo._id}`);
                    toast.success('Expo deleted');
                    window.location.assign('/app/admin/expos');
                  } catch (error) {
                    toast.error(apiError(error));
                  }
                }}
              >
                Delete expo
              </Button>
            </div>
          </div>
        </div>
      )}

      <ExpoForm
        open={editExpoOpen}
        onClose={() => setEditExpoOpen(false)}
        expo={expo}
        isAdmin={user?.role === 'admin'}
        onSaved={(saved) =>
          setDetail((previous) => ({ ...previous, expo: { ...previous.expo, ...saved } }))
        }
      />

      <AddBoothModal
        open={addBoothOpen}
        onClose={() => setAddBoothOpen(false)}
        expoId={expo._id}
        count={booths.length}
        onSaved={loadStatic}
      />

      <SessionForm
        open={sessionModal.open}
        onClose={() => setSessionModal({ open: false, session: null })}
        expoId={expo._id}
        session={sessionModal.session}
        defaultStart={expo.startDate ? new Date(new Date(expo.startDate).setHours(10, 0, 0, 0)) : null}
        onSaved={loadStatic}
      />

      <Modal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title="Review application"
        description={reviewing ? `${reviewing.companyName} · ${expo.title}` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewing(null)}>
              Cancel
            </Button>
            <Button
              loading={reviewSaving}
              variant={decision === 'approved' ? 'success' : decision === 'rejected' ? 'danger' : 'primary'}
              onClick={submitReview}
            >
              {decision === 'approved'
                ? reviewBooth
                  ? 'Approve & assign booth'
                  : 'Approve application'
                : decision === 'rejected'
                  ? 'Reject application'
                  : 'Move to pending'}
            </Button>
          </>
        }
      >
        {reviewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <Avatar src={reviewing.exhibitor?.avatar} name={reviewing.companyName} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{reviewing.companyName}</p>
                <p className="truncate text-[11px] text-zinc-500">
                  {reviewing.contactName} · {reviewing.contactEmail}
                </p>
              </div>
              <Badge tone={reviewing.status} dot />
            </div>

            <Field label="Decision" htmlFor="exp-decision">
              <Select
                id="exp-decision"
                value={decision}
                onChange={(event) => setDecision(event.target.value)}
              >
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
                <option value="pending">Back to pending</option>
              </Select>
            </Field>

            {decision === 'approved' && (
              <Field label="Assign booth" htmlFor="exp-booth" hint="Available booths only.">
                <Select
                  id="exp-booth"
                  value={reviewBooth}
                  onChange={(event) => setReviewBooth(event.target.value)}
                >
                  <option value="">No booth yet</option>
                  {booths
                    .filter(
                      (booth) =>
                        booth.status === 'available' ||
                        booth._id === reviewing.requestedBooth?._id ||
                        (booth.status === 'pending' &&
                          String(booth.reservedBy) === String(reviewing.exhibitor?._id)),
                    )
                    .map((booth) => (
                      <option key={booth._id} value={booth._id}>
                        {booth.code} · {booth.hall} · {booth.size}
                      </option>
                    ))}
                </Select>
              </Field>
            )}

            <Field label="Note to exhibitor" htmlFor="exp-note" hint="Sent with the decision.">
              <Textarea
                id="exp-note"
                rows={3}
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="Welcome aboard — your booth is by the main stage."
              />
            </Field>

            {reviewing.requestedBooth && (
              <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                <Store className="h-3 w-3" />
                Requested {reviewing.requestedBooth.code} in {reviewing.requestedBooth.hall}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function ExternalLinkIcon() {
  return <ArrowUpRight className="h-4 w-4" />;
}
