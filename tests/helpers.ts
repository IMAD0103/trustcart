import type { FastifyInstance } from "fastify";

export async function tokenFor(app: FastifyInstance, role: "admin" | "customer") {
  await app.ready();
  return app.jwt.sign({ sub: "00000000-0000-0000-0000-000000000001", role });
}