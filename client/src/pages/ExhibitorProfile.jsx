import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Sparkles,
  Store,
  UserRound,
} from 'lucide-react';
import api, { apiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import StartConversationModal from '../components/StartConversationModal';
import { fmtDate, roleLabel } from '../lib/utils';

export default function ExhibitorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/users/${id}`)
      .then((response) => {
        if (active) setProfile(response.data.data.user);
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
  }, [id]);

  if (loading) {
    return (
      <div className="section-shell pb-20 pt-28">
        <div className="skeleton h-48 w-full rounded-3xl" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="skeleton h-72 rounded-2xl" />
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="section-shell py-40">
        <EmptyState
          icon={UserRound}
          title="This profile is not available"
          description={error || 'The person may have changed their profile or left the platform.'}
          action={
            <Button as={Link} to="/exhibitors" variant="secondary">
              <ArrowLeft className="h-4 w-4" /> Back to directory
            </Button>
          }
        />
      </div>
    );
  }

  const companyName = profile.company?.name || profile.name;
  const isSelf = user && String(user._id) === String(profile._id);
  const expos = profile.expos || [];
  const products = profile.company?.products || [];
  const isExhibitor = profile.role === 'exhibitor';

  const startChat = () => {
    if (!user) {
      navigate('/login', { state: { from: `/exhibitors/${id}` } });
      return;
    }
    setChatOpen(true);
  };

  return (
    <div className="pb-20 pt-24">
      <div className="section-shell">
        <Link
          to="/exhibitors"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Exhibitor directory
        </Link>

        <div className="glass relative mt-5 overflow-hidden rounded-3xl">
          <div className="relative h-36 bg-gradient-to-r from-violet-600/30 via-indigo-600/20 to-cyan-500/15 sm:h-44">
            <div className="grid-pattern absolute inset-0 opacity-40" />
            <div className="glow-orb -right-10 -top-10 h-48 w-48 bg-cyan-400/20" />
          </div>
          <div className="relative px-5 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <Avatar
                  src={profile.company?.logo || profile.avatar}
                  name={companyName}
                  size="2xl"
                  ring
                  className="border border-white/15 bg-ink-900"
                />
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={profile.role}>{roleLabel(profile.role)}</Badge>
                    {isSelf && <span className="chip text-[10px]">This is you</span>}
                  </div>
                  <h1 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                    {companyName}
                  </h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    {[profile.name, profile.title || profile.company?.category]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pb-1">
                {isSelf ? (
                  <Button as={Link} to="/app/settings" variant="secondary" size="sm">
                    Edit profile
                  </Button>
                ) : (
                  <Button size="sm" icon={MessageSquare} onClick={startChat}>
                    Start a conversation
                  </Button>
                )}
                {profile.company?.website && (
                  <Button
                    as="a"
                    href={profile.company.website}
                    target="_blank"
                    rel="noreferrer"
                    variant="secondary"
                    size="sm"
                    icon={Globe}
                  >
                    Website
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-500">
              {profile.company?.category && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> {profile.company.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> {profile.email}
              </span>
              {profile.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {profile.phone}
                </span>
              )}
              {expos.length > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Store className="h-3.5 w-3.5" /> Exhibiting at {expos.length} expo
                  {expos.length === 1 ? '' : 's'}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-5">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white">
                About {isExhibitor ? companyName : profile.name}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-[1.8] text-zinc-400">
                {profile.company?.description ||
                  profile.bio ||
                  'This member has not added a description yet.'}
              </p>

              {products.length > 0 && (
                <>
                  <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold text-zinc-200">
                    <Package className="h-4 w-4 text-violet-300" /> Products & services
                  </h3>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {products.map((product) => (
                      <div
                        key={product}
                        className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-[13px] text-zinc-300"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" />
                        {product}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {profile.interests?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {profile.interests.map((interest) => (
                    <span key={interest} className="chip text-[10px]">
                      {interest}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <CalendarDays className="h-4 w-4 text-violet-300" /> On the floor
              </h2>
              {expos.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {expos.map(({ expo, booth }) => (
                    <div
                      key={expo?._id}
                      className="flex flex-col gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/expos/${expo?.slug}`}
                          className="truncate text-sm font-semibold text-white transition hover:text-violet-200"
                        >
                          {expo?.title}
                        </Link>
                        <p className="mt-1 text-[11px] text-zinc-500">
                          {expo?.startDate ? fmtDate(expo.startDate, 'MMM d') : ''} –{' '}
                          {expo?.endDate ? fmtDate(expo.endDate, 'MMM d, yyyy') : ''}
                          {expo?.venue?.city ? ` · ${expo.venue.city}` : ''}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {booth ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-200">
                            <Store className="h-3 w-3" /> {booth.code} · {booth.hall}
                          </span>
                        ) : (
                          <Badge tone="pending">Booth pending</Badge>
                        )}
                        <Link
                          to={`/expos/${expo?.slug}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-white/25 hover:text-white"
                          aria-label={`View ${expo?.title}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center">
                  <Sparkles className="mx-auto h-5 w-5 text-zinc-600" />
                  <p className="mt-2 text-sm text-zinc-500">
                    No confirmed expo booths yet. Check back soon.
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-white">Contact</h3>
              <dl className="mt-4 space-y-3.5 text-sm">
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-zinc-500">Contact person</dt>
                  <dd className="mt-1 text-zinc-200">{profile.name}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-zinc-500">Email</dt>
                  <dd className="mt-1 break-all text-zinc-200">{profile.email}</dd>
                </div>
                {profile.company?.website && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-zinc-500">Website</dt>
                    <dd className="mt-1 truncate">
                      <a
                        href={profile.company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-violet-300 hover:text-violet-200"
                      >
                        {profile.company.website}
                      </a>
                    </dd>
                  </div>
                )}
                {profile.company?.category && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-zinc-500">Sector</dt>
                    <dd className="mt-1 text-zinc-200">{profile.company.category}</dd>
                  </div>
                )}
              </dl>
              {!isSelf && (
                <Button
                  className="mt-5 w-full"
                  size="sm"
                  icon={MessageSquare}
                  onClick={startChat}
                >
                  Message {profile.name.split(' ')[0]}
                </Button>
              )}
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/[0.04] p-5">
              <div className="glow-orb -right-8 -top-10 h-28 w-28 bg-violet-500/25" />
              <p className="relative text-sm font-semibold text-white">Meeting at the expo?</p>
              <p className="relative mt-1 text-[13px] leading-relaxed text-zinc-400">
                Send a message to arrange a demo or a coffee. Replies land in your EventSphere inbox.
              </p>
              {!isSelf && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="relative mt-4 w-full"
                  onClick={startChat}
                >
                  Start the conversation
                </Button>
              )}
            </div>
          </aside>
        </div>
      </div>

      <StartConversationModal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        participant={profile}
        expoId={expos[0]?.expo?._id}
        defaultSubject={`Hello from EventSphere${expos[0]?.expo?.title ? ` · ${expos[0].expo.title}` : ''}`}
        initialMessage={`Hi ${profile.name.split(' ')[0]}, I came across ${companyName} and would love to connect.`}
      />
    </div>
  );
}
