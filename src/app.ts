import Fastify from "fastify";
import { productRoutes } from "./modules/products/product.routes.js";

export function buildApp() {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });

  app.get("/health", async () => {
    return { status: "ok", service: "trustcart" };
  });

  app.register(productRoutes, { prefix: "/products" });

  return app;
}