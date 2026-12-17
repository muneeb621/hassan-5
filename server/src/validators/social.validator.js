import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');

export const startConversationSchema = z.object({
  participantId: objectId,
  expo: objectId.nullable().optional(),
  subject: z.string().trim().max(140).optional(),
  message: z.string().trim().max(4000).optional(),
});

export const sendMessageSchema = z.object({
  text: z.string().trim().min(1, 'Message cannot be empty').max(4000),
  attachments: z.array(z.string().trim().max(600)).max(5).optional(),
});

export const feedbackSchema = z.object({
  category: z.enum(['general', 'bug', 'feature', 'complaint', 'compliment']).optional(),
  subject: z.string().trim().min(3, 'Subject is required').max(160),
  message: z.string().trim().min(10, 'Please add at least 10 characters').max(3000),
  rating: z.coerce.number().int().min(1).max(5).optional().nullable(),
});

export const feedbackStatusSchema = z.object({
  status: z.enum(['new', 'reviewing', 'resolved']),
  adminNote: z.string().trim().max(1000).optional(),
});
