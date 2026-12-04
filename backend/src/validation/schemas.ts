import { z } from 'zod';
import { DELIVERABLE_STATUSES, PLATFORMS } from '../types/models';

export const uuidParamSchema = z.string().uuid('Invalid UUID format');

export const createCampaignSchema = z.object({
  name: z.string().trim().min(1, 'Campaign name is required').max(120),
  brand: z.string().trim().min(1, 'Brand name is required').max(120),
  budget: z.coerce.number().nonnegative('Budget must be 0 or greater'),
});

export const createDeliverableSchema = z.object({
  creator_handle: z
    .string()
    .trim()
    .min(1, 'Creator handle is required')
    .max(80)
    .transform((handle) => (handle.startsWith('@') ? handle : `@${handle}`)),
  platform: z.enum(PLATFORMS),
  status: z.enum(DELIVERABLE_STATUSES).default('Briefed'),
  fee: z.coerce.number().nonnegative('Fee must be 0 or greater').default(0),
  disclosure_verified: z.boolean().default(false),
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD')
    .nullable()
    .optional(),
});

export const updateDeliverableSchema = z
  .object({
    creator_handle: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .transform((handle) => (handle.startsWith('@') ? handle : `@${handle}`))
      .optional(),
    platform: z.enum(PLATFORMS).optional(),
    status: z.enum(DELIVERABLE_STATUSES).optional(),
    fee: z.coerce.number().nonnegative().optional(),
    disclosure_verified: z.boolean().optional(),
    due_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD')
      .nullable()
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  });
