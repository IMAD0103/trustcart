import { eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { products } from "../../db/schema.js";
import type { CreateProductInput } from "./product.schema.js";

export const productRepository = {
  async list() {
    return db.select().from(products);
  },

  async findById(id: string) {
    const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return row;
  },

  async create(input: CreateProductInput) {
    const [row] = await db.insert(products).values(input).returning();
    return row;
  },

  async clear() {
    await db.delete(products);
  },
};