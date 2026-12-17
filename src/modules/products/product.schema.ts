import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(1000).default(""),
  priceCents: z.number().int().positive(),
  stock: z.number().int().min(0),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export interface Product extends CreateProductInput {
  id: string;
  createdAt: string;
}
