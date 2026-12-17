import { eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { users } from "../../db/schema.js";

export const userRepository = {
  async findByEmail(email: string) {
    const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return row;
  },

  async create(email: string, passwordHash: string) {
    const [row] = await db.insert(users).values({ email, passwordHash }).returning();
    return row;
  },

  async clear() {
    await db.delete(users);
  },
};