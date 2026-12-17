import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');

const speakerSchema = z
  .object({
    name: z.string().trim().max(100).optional(),
    role: z.string().trim().max(100).optional(),
    company: z.string().trim().max(100).optional(),
    avatar: z.string().trim().max(600).optional(),
    bio: z.string().trim().max(1000).optional(),
  })
  .optional();

export const createSessionSchema = z.object({
  expo: objectId,
  title: z.string().trim().min(3, 'Session title is required').max(160),
  description: z.string().trim().max(3000).optional(),
  track: z.string().trim().max(60).optional(),
  speaker: speakerSchema,
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  hall: z.string().trim().max(80).optional(),
  capacity: z.coerce.number().int().min(1).max(100000).optional(),
  tags: z.array(z.string().trim().max(40)).max(10).optional(),
  status: z.enum(['scheduled', 'live', 'completed', 'cancelled']).optional(),
});

export const updateSessionSchema = createSessionSchema.partial();
