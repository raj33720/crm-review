import { z } from 'zod';

export const getLeadsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
    sortBy: z
      .enum(['name', 'email', 'company', 'status', 'createdAt'])
      .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    status: z.enum(['New', 'Contacted', 'Qualified', 'Lost', 'Won']).optional(),
    owner: z.string().optional(),
    search: z.string().max(100).optional(),
  }),
});

export const globalSearchSchema = z.object({
  query: z.object({
    q: z.string().min(1).max(100),
    limit: z.coerce.number().int().min(1).max(20).default(10),
  }),
});

export const createLeadSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    email: z.string().email('Valid email is required'),
    company: z.string().min(1, 'Company is required').max(200),
    status: z.enum(['New', 'Contacted', 'Qualified', 'Lost', 'Won']).default('New'),
    owner: z.string().optional(),
  }),
});

export const updateLeadSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    email: z.string().email().optional(),
    company: z.string().min(1).max(200).optional(),
    status: z.enum(['New', 'Contacted', 'Qualified', 'Lost', 'Won']).optional(),
    owner: z.string().optional(),
  }),
});

export const leadIdSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});
