import bcrypt from "bcryptjs";
import type { FastifyInstance } from "fastify";
import { loginSchema, registerSchema } from "./auth.schema.js";
import { userRepository } from "./user.repository.js";

export async function authRoutes(app: FastifyInstance) {
  app.post("/register", async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: "Validation failed", details: parsed.error.issues });
    }
    const { email, password } = parsed.data;

    if (await userRepository.findByEmail(email)) {
      return reply.code(409).send({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepository.create(email, passwordHash);
    return reply.code(201).send({ id: user.id, email: user.email, role: user.role });
  });

  app.post("/login", async (req, reply) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Validation failed" });
    }
    const { email, password } = parsed.data;

    const user = await userRepository.findByEmail(email);
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !valid) {
      return reply.code(401).send({ error: "Invalid credentials" });
    }

    const token = app.jwt.sign(
      { sub: user.id, role: user.role },
      { expiresIn: "1h" },
    );
    return { token };
  });

  app.get("/me", { onRequest: [(req) => req.jwtVerify()] }, async (req) => {
    return req.user;
  });
}