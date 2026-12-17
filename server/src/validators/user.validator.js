import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  title: z.string().trim().max(100).optional(),
  bio: z.string().trim().max(1200).optional(),
  avatar: z.string().trim().max(600).optional(),
  interests: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  company: z
    .object({
      name: z.string().trim().max(120).optional(),
      website: z.string().trim().max(300).optional(),
      category: z.string().trim().max(80).optional(),
      description: z.string().trim().max(2000).optional(),
      logo: z.string().trim().max(600).optional(),
      products: z.array(z.string().trim().max(80)).max(30).optional(),
    })
    .optional(),
});

export const roleUpdateSchema = z.object({
  role: z.enum(['admin', 'organizer', 'exhibitor', 'attendee']).optional(),
  status: z.enum(['active', 'suspended']).optional(),
});
