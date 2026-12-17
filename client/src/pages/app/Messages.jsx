import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  MessagesSquare,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, fmtDate, fmtTime, relativeTime } from '../../lib/utils';

function nameOf(person) {
  return person?.company?.name || person?.name || 'EventSphere member';
}

function ConversationItem({ conversation, active, userId, onSelect }) {
  const partner = conversation.partner;
  const mine = String(conversation.lastMessage?.sender) === String(userId);
  return (
    <button
      type="button"
      onClick={() => onSelect(conversation._id)}
      className={cn(
        'flex w-full items-start gap-3 border-l-2 px-3.5 py-3 text-left transition',
        active
          ? 'border-violet-400 bg-violet-500/[0.08]'
          : 'border-transparent hover:border-white/10 hover:bg-white/[0.03]',
      )}
    >
      <div className="relative shrink-0">
        <Avatar src={partner?.avatar || partner?.company?.logo} name={nameOf(partner)} size="md" />
        {conversation.unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-violet-500 px-1 text-[9px] font-bold text-white">
            {conversation.unread}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              'truncate text-[12.5px]',
              conversation.unread > 0 ? 'font-semibold text-white' : 'font-medium text-zinc-200',
            )}
          >
            {nameOf(partner)}
          </p>
          <span className="shrink-0 text-[9px] text-zinc-600">
            {conversation.lastMessage?.at ? relativeTime(conversation.lastMessage.at) : ''}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[10px] text-zinc-500">
          {conversation.expo?.title || conversation.subject || partner?.title || 'Direct message'}
        </p>
        <p
          className={cn(
            'mt-1 truncate text-[11px]',
            conversation.unread > 0 ? 'text-zinc-300' : 'text-zinc-600',
          )}
        >
          {mine && 'You: '}
          {conversation.lastMessage?.text || 'Say hello…'}
        </p>
      </div>
    </button>
  );
}

export default function Messages() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, socket } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const bottomRef = useRef(null);
  const activeIdRef = useRef(null);

  const loadConversations = useCallback(
    (quiet = false) => {
      if (!quiet) setLoadingList(true);
      api
        .get('/conversations')
        .then((response) => setConversations(response.data.data.conversations))
        .catch((error) => {
          if (!quiet) toast.error(apiError(error));
        })
        .finally(() => {
          if (!quiet) setLoadingList(false);
        });
    },
    [],
  );

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    activeIdRef.current = id || null;
    setPartnerTyping(false);
    if (!id) {
      setActiveConversation(null);
      setMessages([]);
      return undefined;
    }

    let active = true;
    setLoadingThread(true);
    api
      .get(`/conversations/${id}/messages`)
      .then((response) => {
        if (!active) return;
        setActiveConversation(response.data.data.conversation);
        setMessages(response.data.data.messages);
        loadConversations(true);
      })
      .catch((error) => {
        if (active) toast.error(apiError(error));
      })
      .finally(() => {
        if (active) setLoadingThread(false);
      });

    if (socket) socket.emit('join:conversation', id);

    return () => {
      active = false;
    };
  }, [id, socket, loadConversations]);

  useEffect(() => {
    if (!socket) return undefined;

    const onMessage = (message) => {
      if (String(message.conversation) === String(activeIdRef.current)) {
        setMessages((previous) =>
          previous.some((item) => item._id === message._id) ? previous : [...previous, message],
        );
      }
      loadConversations(true);
    };

    const onConversationUpdated = () => loadConversations(true);

    const onTyping = (payload) => {
      if (String(payload.conversationId) !== String(activeIdRef.current)) return;
      if (String(payload.user?._id) === String(user?._id)) return;
      setPartnerTyping(Boolean(payload.isTyping));
    };

    socket.on('message:new', onMessage);
    socket.on('conversation:updated', onConversationUpdated);
    socket.on('typing', onTyping);

    return () => {
      socket.off('message:new', onMessage);
      socket.off('conversation:updated', onConversationUpdated);
      socket.off('typing', onTyping);
    };
  }, [socket, user?._id, loadConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, partnerTyping]);

  const partner = useMemo(() => {
    if (activeConversation?.participants) {
      return activeConversation.participants.find(
        (participant) => String(participant._id) !== String(user?._id),
      );
    }
    const fromList = conversations.find((conversation) => conversation._id === id);
    return fromList?.partner;
  }, [activeConversation, conversations, id, user?._id]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((conversation) =>
      [nameOf(conversation.partner), conversation.expo?.title, conversation.subject, conversation.lastMessage?.text]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [conversations, search]);

  const send = async (event) => {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || !id) return;
    setSending(true);
    setDraft('');
    try {
      const { data } = await api.post(`/conversations/${id}/messages`, { text });
      setMessages((previous) =>
        previous.some((item) => item._id === data.data.message._id)
          ? previous
          : [...previous, data.data.message],
      );
      loadConversations(true);
    } catch (error) {
      setDraft(text);
      toast.error(apiError(error));
    } finally {
      setSending(false);
    }
  };

  const emitTyping = (value) => {
    if (!socket || !id) return;
    socket.emit('typing', { conversationId: id, isTyping: value });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-300/80">
            Inbox
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
            Conversations that move the show.
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {conversations.length} thread{conversations.length === 1 ? '' : 's'} · delivered in real
            time.
          </p>
        </div>
        <Button as={Link} to="/exhibitors" variant="secondary" icon={Building2}>
          Discover exhibitors
        </Button>
      </div>

      <div className="glass grid min-h-[calc(100vh-280px)] overflow-hidden rounded-2xl lg:grid-cols-[320px_1fr]">
        {/* Conversation list */}
        <aside
          className={cn(
            'flex flex-col border-white/[0.07] lg:border-r',
            id ? 'hidden lg:flex' : 'flex',
          )}
        >
          <div className="border-b border-white/[0.06] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search conversations…"
                className="input h-9 py-0 pl-9 text-[12px]"
                aria-label="Search conversations"
              />
            </div>
          </div>

          <div className="no-scrollbar flex-1 overflow-y-auto">
            {loadingList ? (
              <div className="p-3">
                <SkeletonRows rows={4} className="border-0 bg-transparent p-0" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-500/10 text-violet-300">
                  <MessagesSquare className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-medium text-white">
                  {conversations.length ? 'No matches' : 'No conversations yet'}
                </p>
                <p className="mt-1 max-w-[200px] text-[11px] leading-relaxed text-zinc-500">
                  {conversations.length
                    ? 'Try another name or expo.'
                    : 'Open an exhibitor profile and start a conversation. It will appear here.'}
                </p>
                {!conversations.length && (
                  <Button as={Link} to="/exhibitors" size="sm" className="mt-4">
                    Find someone
                  </Button>
                )}
              </div>
            ) : (
              filtered.map((conversation) => (
                <ConversationItem
                  key={conversation._id}
                  conversation={conversation}
                  active={conversation._id === id}
                  userId={user?._id}
                  onSelect={(conversationId) => navigate(`/app/messages/${conversationId}`)}
                />
              ))
            )}
          </div>
        </aside>

        {/* Thread */}
        <section className={cn('flex min-w-0 flex-col', id ? 'flex' : 'hidden lg:flex')}>
          {!id ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <span className="relative grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/20 to-cyan-400/10 text-violet-300">
                <MessagesSquare className="h-7 w-7" />
                <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-violet-500 text-[9px] font-bold text-white">
                  {conversations.reduce((sum, item) => sum + (item.unread || 0), 0)}
                </span>
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-white">
                Pick a conversation
              </h2>
              <p className="mt-1 max-w-xs text-[12px] leading-relaxed text-zinc-500">
                Your messages with organizers, exhibitors and attendees live here — and update as they
                type.
              </p>
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3">
                <button
                  type="button"
                  onClick={() => navigate('/app/messages')}
                  aria-label="Back to conversations"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <Avatar
                  src={partner?.avatar || partner?.company?.logo}
                  name={nameOf(partner)}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-white">{nameOf(partner)}</p>
                  <p className="truncate text-[10px] text-zinc-500">
                    {partnerTyping ? (
                      <span className="text-violet-300">typing…</span>
                    ) : (
                      [partner?.name, partner?.title || partner?.company?.category]
                        .filter(Boolean)
                        .join(' · ') || 'Direct message'
                    )}
                  </p>
                </div>
                {partner?._id && (
                  <Button
                    as={Link}
                    to={`/exhibitors/${partner._id}`}
                    variant="ghost"
                    size="xs"
                    className="hidden sm:inline-flex"
                  >
                    Profile <ArrowUpRight className="h-3 w-3" />
                  </Button>
                )}
              </header>

              {activeConversation?.expo?.title && (
                <div className="flex items-center gap-2 border-b border-white/[0.05] bg-violet-500/[0.05] px-4 py-2 text-[10px] text-violet-200">
                  <Sparkles className="h-3 w-3" />
                  About {activeConversation.expo.title}
                  <Link
                    to={`/expos/${activeConversation.expo.slug}`}
                    className="ml-auto inline-flex items-center gap-0.5 font-semibold hover:text-white"
                  >
                    Open expo <ArrowUpRight className="h-2.5 w-2.5" />
                  </Link>
                </div>
              )}

              <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
                {loadingThread ? (
                  <div className="space-y-3">
                    {[0, 1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className={cn('flex', item % 2 ? 'justify-end' : 'justify-start')}
                      >
                        <div className="skeleton h-16 w-2/3 rounded-2xl sm:w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.04] text-zinc-500">
                      <MessagesSquare className="h-5 w-5" />
                    </span>
                    <p className="mt-3 text-sm font-medium text-white">Start the conversation</p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Introduce yourself — replies arrive live.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {messages.map((message, index) => {
                      const mine = String(message.sender?._id || message.sender) === String(user?._id);
                      const previous = messages[index - 1];
                      const newGroup =
                        !previous ||
                        String(previous.sender?._id || previous.sender) !==
                          String(message.sender?._id || message.sender) ||
                        new Date(message.createdAt) - new Date(previous.createdAt) > 5 * 60 * 1000;
                      return (
                        <motion.div
                          key={message._id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={cn('flex gap-2', mine ? 'justify-end' : 'justify-start', !newGroup && '-mt-0.5')}
                        >
                          {!mine && (
                            <span className={cn('w-7 shrink-0', !newGroup && 'opacity-0')}>
                              {newGroup && (
                                <Avatar
                                  src={message.sender?.avatar || message.sender?.company?.logo}
                                  name={nameOf(message.sender)}
                                  size="xs"
                                />
                              )}
                            </span>
                          )}
                          <div className={cn('max-w-[82%] sm:max-w-[68%]', mine && 'items-end')}>
                            <div
                              className={cn(
                                'whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm',
                                mine
                                  ? 'rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white'
                                  : 'rounded-bl-md border border-white/[0.08] bg-white/[0.05] text-zinc-200',
                              )}
                            >
                              {message.text}
                            </div>
                            <p
                              className={cn(
                                'mt-0.5 text-[9px] text-zinc-600',
                                mine ? 'text-right' : 'text-left',
                              )}
                            >
                              {fmtTime(message.createdAt)}
                              {mine && index === messages.length - 1 && ' · delivered'}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}

                    <AnimatePresence>
                      {partnerTyping && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2"
                        >
                          <Avatar
                            src={partner?.avatar || partner?.company?.logo}
                            name={nameOf(partner)}
                            size="xs"
                          />
                          <span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white/[0.08] bg-white/[0.05] px-3 py-2">
                            {[0, 1, 2].map((dot) => (
                              <span
                                key={dot}
                                className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"
                                style={{ animationDelay: `${dot * 120}ms` }}
                              />
                            ))}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div ref={bottomRef} />
                  </div>
                )}
              </div>

              <form
                onSubmit={send}
                className="flex items-end gap-2 border-t border-white/[0.07] bg-ink-900/40 p-3"
              >
                <textarea
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    emitTyping(Boolean(event.target.value.trim()));
                  }}
                  onBlur={() => emitTyping(false)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      send(event);
                    }
                  }}
                  rows={1}
                  maxLength={4000}
                  placeholder="Write a message…  (Enter to send)"
                  aria-label="Message"
                  className="input max-h-32 min-h-[44px] flex-1 resize-none py-3 text-[13px]"
                />
                <Button
                  type="submit"
                  size="md"
                  loading={sending}
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="shrink-0"
                >
                  {!sending && <Send className="h-4 w-4" />}
                </Button>
              </form>
            </>
          )}
        </section>
      </div>

      <p className="text-center text-[10px] text-zinc-600">
        Messages are private between participants · {fmtDate(new Date(), 'MMM d, yyyy')}
      </p>
    </div>
  );
}
