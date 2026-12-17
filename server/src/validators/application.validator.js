import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');
const optionalEmail = z.union([z.literal(''), z.string().trim().toLowerCase().email('Enter a valid email')]);

export const createApplicationSchema = z.object({
  expo: objectId,
  companyName: z.string().trim().min(2, 'Company name is required').max(140),
  contactName: z.string().trim().max(100).optional(),
  contactEmail: optionalEmail.optional(),
  phone: z.string().trim().max(30).optional(),
  website: z.string().trim().max(300).optional(),
  category: z.string().trim().max(80).optional(),
  description: z.string().trim().max(3000).optional(),
  products: z.array(z.string().trim().max(80)).max(30).optional(),
  documents: z.array(z.string().trim().max(600)).max(10).optional(),
  boothPreference: z
    .object({
      size: z.enum(['small', 'medium', 'large', 'premium']).optional(),
      hall: z.string().trim().max(80).optional(),
    })
    .optional(),
  requestedBooth: objectId.nullable().optional(),
});

export const reviewApplicationSchema = z.object({
  status: z.enum(['approved', 'rejected', 'pending']),
  reviewNote: z.string().trim().max(1000).optional(),
  booth: objectId.nullable().optional(),
});
