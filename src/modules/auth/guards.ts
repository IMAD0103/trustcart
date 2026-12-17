import type { FastifyReply, FastifyRequest } from "fastify";

export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  try {
    await req.jwtVerify();
  } catch {
    return reply.code(401).send({ error: "Authentication required" });
  }
}

export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  const denied = await requireAuth(req, reply);
  if (denied) return denied;
  if ((req.user as { role?: string }).role !== "admin") {
    return reply.code(403).send({ error: "Admin access required" });
  }
}