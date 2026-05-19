import { z } from 'zod';

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(5, 'Name must be at least 5 characters').optional(),
    email: z.string().email('Please provide a valid email').optional(),
    password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  }).strict(),
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
});

export const getUserSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
});

export const deleteUserSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
});

export const changeRoleSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
  body: z.object({
    role: z.enum(['admin', 'manager', 'sales_rep'], {
      required_error: 'Role is required',
      invalid_type_error: 'Role must be admin, manager, or sales_rep',
    }),
  }),
});
