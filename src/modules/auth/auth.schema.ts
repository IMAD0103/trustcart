import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email().max(255).transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().email().transform((v) => v.toLowerCase()),
  password: z.string().min(1),
});