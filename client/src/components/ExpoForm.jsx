import { useEffect, useState } from 'react';
import { CalendarDays, ImageIcon, MapPin, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../lib/api';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { Field, Input, Select, Textarea } from './ui/Field';
import { EXPO_CATEGORIES, THEMES } from '../lib/constants';
import { toDateInput } from '../lib/utils';

const emptyForm = {
  title: '',
  tagline: '',
  description: '',
  theme: 'Artificial Intelligence',
  category: 'Technology Expo',
  coverImage: '',
  startDate: '',
  endDate: '',
  venueName: '',
  venueAddress: '',
  venueCity: '',
  venueCountry: '',
  capacity: 500,
  ticketPrice: 0,
  website: '',
  highlights: '',
  tags: '',
  status: 'draft',
  isFeatured: false,
};

const fromExpo = (expo) => ({
  title: expo.title || '',
  tagline: expo.tagline || '',
  description: expo.description || '',
  theme: expo.theme || 'Technology Expo',
  category: expo.category || 'Technology Expo',
  coverImage: expo.coverImage || '',
  startDate: toDateInput(expo.startDate),
  endDate: toDateInput(expo.endDate),
  venueName: expo.venue?.name || '',
  venueAddress: expo.venue?.address || '',
  venueCity: expo.venue?.city || '',
  venueCountry: expo.venue?.country || '',
  capacity: expo.capacity || 500,
  ticketPrice: expo.ticketPrice || 0,
  website: expo.website || '',
  highlights: (expo.highlights || []).join('\n'),
  tags: (expo.tags || []).join(', '),
  status: expo.status || 'draft',
  isFeatured: Boolean(expo.isFeatured),
});

export default function ExpoForm({ open, onClose, expo, onSaved, isAdmin = false }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm(expo ? fromExpo(expo) : emptyForm);
    setError('');
  }, [open, expo]);

  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (new Date(form.endDate) < new Date(form.startDate)) {
      setError('The end date must be after the start date.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        theme: form.theme,
        category: form.category,
        coverImage: form.coverImage.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
        venue: {
          name: form.venueName.trim(),
          address: form.venueAddress.trim(),
          city: form.venueCity.trim(),
          country: form.venueCountry.trim(),
        },
        capacity: Number(form.capacity) || 1,
        ticketPrice: Number(form.ticketPrice) || 0,
        website: form.website.trim(),
        status: form.status,
        highlights: form.highlights
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      };
      if (isAdmin) payload.isFeatured = Boolean(form.isFeatured);

      const response = expo
        ? await api.patch(`/expos/${expo._id}`, payload)
        : await api.post('/expos', payload);

      toast.success(expo ? 'Expo updated' : 'Expo created');
      onSaved?.(response.data.data.expo);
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
      title={expo ? 'Edit expo' : 'Create a new expo'}
      description={
        expo
          ? 'Changes go live instantly for everyone on the platform.'
          : 'Start with the essentials — you can refine the floor plan and schedule next.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="expo-form"
            loading={saving}
            icon={expo ? undefined : Sparkles}
          >
            {expo ? 'Save changes' : 'Create expo'}
          </Button>
        </>
      }
    >
      <form id="expo-form" onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="expo-title" className="sm:col-span-2">
            <Input
              id="expo-title"
              required
              minLength={3}
              value={form.title}
              onChange={(event) => set('title', event.target.value)}
              placeholder="Nova Future Expo 2027"
            />
          </Field>

          <Field label="Tagline" htmlFor="expo-tagline" className="sm:col-span-2">
            <Input
              id="expo-tagline"
              maxLength={200}
              value={form.tagline}
              onChange={(event) => set('tagline', event.target.value)}
              placeholder="Where robotics meets the next decade"
            />
          </Field>

          <Field label="Theme" htmlFor="expo-theme">
            <Select
              id="expo-theme"
              value={form.theme}
              onChange={(event) => set('theme', event.target.value)}
            >
              {THEMES.map((theme) => (
                <option key={theme} value={theme}>
                  {theme}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Category" htmlFor="expo-category">
            <Select
              id="expo-category"
              value={form.category}
              onChange={(event) => set('category', event.target.value)}
            >
              {EXPO_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Starts" htmlFor="expo-start">
            <Input
              id="expo-start"
              type="datetime-local"
              required
              value={form.startDate}
              onChange={(event) => set('startDate', event.target.value)}
            />
          </Field>

          <Field label="Ends" htmlFor="expo-end">
            <Input
              id="expo-end"
              type="datetime-local"
              required
              value={form.endDate}
              onChange={(event) => set('endDate', event.target.value)}
            />
          </Field>

          <Field label="Capacity" htmlFor="expo-capacity">
            <Input
              id="expo-capacity"
              type="number"
              min={1}
              value={form.capacity}
              onChange={(event) => set('capacity', event.target.value)}
            />
          </Field>

          <Field label="Ticket price (USD)" htmlFor="expo-price" hint="0 means free entry.">
            <Input
              id="expo-price"
              type="number"
              min={0}
              value={form.ticketPrice}
              onChange={(event) => set('ticketPrice', event.target.value)}
            />
          </Field>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
            <MapPin className="h-3.5 w-3.5 text-violet-300" /> Venue
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Venue name" htmlFor="venue-name" className="sm:col-span-2">
              <Input
                id="venue-name"
                value={form.venueName}
                onChange={(event) => set('venueName', event.target.value)}
                placeholder="Pier 27"
              />
            </Field>
            <Field label="Address" htmlFor="venue-address" className="sm:col-span-2">
              <Input
                id="venue-address"
                value={form.venueAddress}
                onChange={(event) => set('venueAddress', event.target.value)}
                placeholder="The Embarcadero"
              />
            </Field>
            <Field label="City" htmlFor="venue-city">
              <Input
                id="venue-city"
                value={form.venueCity}
                onChange={(event) => set('venueCity', event.target.value)}
                placeholder="San Francisco"
              />
            </Field>
            <Field label="Country" htmlFor="venue-country">
              <Input
                id="venue-country"
                value={form.venueCountry}
                onChange={(event) => set('venueCountry', event.target.value)}
                placeholder="United States"
              />
            </Field>
          </div>
        </div>

        <Field label="Cover image URL" htmlFor="expo-cover" hint="Paste an https image link.">
          <div className="relative">
            <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              id="expo-cover"
              value={form.coverImage}
              onChange={(event) => set('coverImage', event.target.value)}
              placeholder="https://images.unsplash.com/…"
              className="pl-10"
            />
          </div>
        </Field>

        <Field label="Description" htmlFor="expo-description">
          <Textarea
            id="expo-description"
            rows={4}
            value={form.description}
            onChange={(event) => set('description', event.target.value)}
            placeholder="What makes this expo unmissable?"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Highlights"
            htmlFor="expo-highlights"
            hint="One highlight per line."
          >
            <Textarea
              id="expo-highlights"
              rows={4}
              value={form.highlights}
              onChange={(event) => set('highlights', event.target.value)}
              placeholder={'120+ exhibitors\nLive robotics arena\nFounder office hours'}
            />
          </Field>
          <Field label="Tags" htmlFor="expo-tags" hint="Comma separated.">
            <Textarea
              id="expo-tags"
              rows={4}
              value={form.tags}
              onChange={(event) => set('tags', event.target.value)}
              placeholder="robotics, ai, hardware"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Website" htmlFor="expo-website">
            <Input
              id="expo-website"
              value={form.website}
              onChange={(event) => set('website', event.target.value)}
              placeholder="https://expo.example.com"
            />
          </Field>
          <Field label="Visibility" htmlFor="expo-status" hint="Publish when the details are ready.">
            <Select
              id="expo-status"
              value={form.status}
              onChange={(event) => set('status', event.target.value)}
            >
              <option value="draft">Draft — only you can see it</option>
              <option value="published">Published — open for registration</option>
              <option value="live">Live — happening now</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </Field>
        </div>

        {isAdmin && (
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(event) => set('isFeatured', event.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-white/5 accent-violet-500"
            />
            Feature this expo on the landing page
          </label>
        )}

        {error && (
          <p className="rounded-xl border border-red-400/25 bg-red-400/[0.07] px-4 py-3 text-xs text-red-300">
            {error}
          </p>
        )}

        <p className="flex items-center gap-1.5 text-[11px] text-zinc-600">
          <CalendarDays className="h-3 w-3" />
          Dates use your local timezone; participants see their own local time.
        </p>
      </form>
    </Modal>
  );
}
