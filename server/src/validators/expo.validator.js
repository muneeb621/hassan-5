import { z } from 'zod';

const venueSchema = z
  .object({
    name: z.string().trim().max(160).optional(),
    address: z.string().trim().max(240).optional(),
    city: z.string().trim().max(100).optional(),
    country: z.string().trim().max(100).optional(),
    mapUrl: z.string().trim().max(500).optional(),
  })
  .optional();

export const createExpoSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  tagline: z.string().trim().max(200).optional(),
  description: z.string().trim().max(8000).optional(),
  theme: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(15).optional(),
  coverImage: z.string().trim().max(600).optional(),
  logo: z.string().trim().max(600).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  venue: venueSchema,
  status: z.enum(['draft', 'published', 'live', 'completed', 'cancelled']).optional(),
  capacity: z.coerce.number().int().min(1).max(1_000_000).optional(),
  ticketPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  website: z.string().trim().max(300).optional(),
  highlights: z.array(z.string().trim().max(160)).max(20).optional(),
  isFeatured: z.boolean().optional(),
});

export const updateExpoSchema = createExpoSchema.partial();

export const statusSchema = z.object({
  status: z.enum(['draft', 'published', 'live', 'completed', 'cancelled']),
});
