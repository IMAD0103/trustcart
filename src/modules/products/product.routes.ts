import { requireAdmin } from "../auth/guards.js";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { productRepository } from "./product.repository.js";
import { createProductSchema } from "./product.schema.js";

const idSchema = z.string().uuid();

export async function productRoutes(app: FastifyInstance) {
  app.get("/", async () => productRepository.list());

  app.get<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const id = idSchema.safeParse(req.params.id);
    if (!id.success) {
      return reply.code(404).send({ error: "Product not found" });
    }
    const product = await productRepository.findById(id.data);
    if (!product) {
      return reply.code(404).send({ error: "Product not found" });
    }
    return product;
  });

   app.post("/", { preHandler: [requireAdmin] }, async (req, reply) => {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "Validation failed", details: parsed.error.issues });
    }
    const product = await productRepository.create(parsed.data);
    return reply.code(201).send(product);
  });
}