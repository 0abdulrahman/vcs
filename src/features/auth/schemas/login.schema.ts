import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(2, 'Username is required'),
  password: z.string().min(8, 'Password is required'),
});
