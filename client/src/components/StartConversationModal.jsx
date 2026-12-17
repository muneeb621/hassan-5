import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../lib/api';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { Field, Input, Textarea } from './ui/Field';
import Avatar from './ui/Avatar';

export default function StartConversationModal({
  open,
  onClose,
  participant,
  expoId,
  defaultSubject = '',
  initialMessage = '',
}) {
  const navigate = useNavigate();
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState(initialMessage);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSubject(defaultSubject);
    setMessage(initialMessage);
  }, [open, defaultSubject, initialMessage]);

  const submit = async (event) => {
    event.preventDefault();
    if (!message.trim()) {
      toast.error('Write a short message to start the conversation.');
      return;
    }
    setSending(true);
    try {
      const { data } = await api.post('/conversations', {
        participantId: participant._id,
        expo: expoId || undefined,
        subject: subject.trim() || undefined,
        message: message.trim(),
      });
      toast.success('Conversation started');
      onClose();
      navigate(`/app/messages/${data.data.conversation._id}`);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSending(false);
    }
  };

  if (!participant) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Start a conversation"
      description="Messages are delivered in real time and stay in your inbox."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="start-conversation-form" loading={sending} icon={Send}>
            Send message
          </Button>
        </>
      }
    >
      <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
        <Avatar
          src={participant.avatar || participant.company?.logo}
          name={participant.company?.name || participant.name}
          size="md"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {participant.company?.name || participant.name}
          </p>
          <p className="truncate text-xs text-zinc-500">
            {[participant.name, participant.title || participant.company?.category]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </div>

      <form id="start-conversation-form" onSubmit={submit} className="space-y-4">
        <Field label="Subject" htmlFor="chat-subject">
          <Input
            id="chat-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            placeholder="What would you like to talk about?"
            maxLength={140}
          />
        </Field>
        <Field
          label="Message"
          htmlFor="chat-message"
          hint={`${message.length}/4000 characters`}
        >
          <Textarea
            id="chat-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Introduce yourself and ask your question…"
            rows={5}
            maxLength={4000}
            required
          />
        </Field>
      </form>
    </Modal>
  );
}
