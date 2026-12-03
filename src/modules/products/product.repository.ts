import { randomUUID } from "node:crypto";
import type { CreateProductInput, Product } from "./product.schema.js";

const products = new Map<string, Product>();

export const productRepository = {
  list(): Product[] {
    return [...products.values()];
  },

  findById(id: string): Product | undefined {
    return products.get(id);
  },

  create(input: CreateProductInput): Product {
    const product: Product = {
      ...input,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    products.set(product.id, product);
    return product;
  },

  clear(): void {
    products.clear();
  },
};