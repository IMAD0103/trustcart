import Fastify from "fastify";
import fastifyJwt from "@fastify/jwt";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { productRoutes } from "./modules/products/product.routes.js";

export function buildApp() {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });

  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters long");
  }
  app.register(fastifyJwt, { secret });

  app.get("/health", async () => {
    return { status: "ok", service: "trustcart" };
  });

  app.register(authRoutes, { prefix: "/auth" });
  app.register(productRoutes, { prefix: "/products" });

  return app;
}