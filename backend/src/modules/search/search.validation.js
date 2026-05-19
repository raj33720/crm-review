import { z } from 'zod';

export const saveSearchSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
    query: z.string().min(1),
    filters: z.object({
      status: z.string().optional(),
      owner: z.string().optional(),
      dateFrom: z.string().datetime().optional(),
      dateTo: z.string().datetime().optional(),
      search: z.string().optional(),
    }).optional(),
  }),
});

export const bulkUpdateSchema = z.object({
  body: z.object({
    ids: z.array(z.string()).min(1),
    updates: z.object({
      status: z.enum(['New', 'Contacted', 'Qualified', 'Lost', 'Won']).optional(),
      owner: z.string().optional(),
    }),
  }),
});

export const bulkDeleteSchema = z.object({
  body: z.object({
    ids: z.array(z.string()).min(1).max(1000),
  }),
});

export const exportSchema = z.object({
  query: z.object({
    format: z.enum(['csv', 'json']).default('json'),
    filters: z.string().optional(),
  }),
});
