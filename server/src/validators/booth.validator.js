import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');

export const createBoothSchema = z.object({
  code: z.string().trim().min(1, 'Booth code is required').max(20),
  hall: z.string().trim().max(80).optional(),
  size: z.enum(['small', 'medium', 'large', 'premium']).optional(),
  price: z.coerce.number().min(0).max(1_000_000).optional(),
  description: z.string().trim().max(1000).optional(),
  features: z.array(z.string().trim().max(60)).max(15).optional(),
  status: z.enum(['available', 'blocked']).optional(),
  position: z
    .object({
      x: z.coerce.number().min(0).max(11),
      y: z.coerce.number().min(0).max(40),
      w: z.coerce.number().min(1).max(12),
      h: z.coerce.number().min(1).max(12),
    })
    .partial()
    .optional(),
});

export const updateBoothSchema = createBoothSchema.partial().extend({
  exhibitor: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  products: z.array(z.string().trim().max(80)).max(30).optional(),
  staff: z
    .array(
      z.object({
        name: z.string().trim().max(80).optional(),
        role: z.string().trim().max(80).optional(),
        email: z.string().trim().max(120).optional(),
      }),
    )
    .max(20)
    .optional(),
});

export const reserveBoothSchema = z.object({
  expo: objectId.optional(),
});
