import type { FastifyInstance } from "fastify";
import { productRepository } from "./product.repository.js";
import { createProductSchema } from "./product.schema.js";

export async function productRoutes(app: FastifyInstance) {
  app.get("/", async () => productRepository.list());

  app.get<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const product = productRepository.findById(req.params.id);
    if (!product) {
      return reply.code(404).send({ error: "Product not found" });
    }
    return product;
  });

  app.post("/", async (req, reply) => {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "Validation failed", details: parsed.error.issues });
    }
    const product = productRepository.create(parsed.data);
    return reply.code(201).send(product);
  });
}