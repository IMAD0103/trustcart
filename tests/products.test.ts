import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { pool } from "../src/db/client.js";
import { productRepository } from "../src/modules/products/product.repository.js";

beforeAll(async () => {
  await productRepository.clear();
});

afterAll(async () => {
  await productRepository.clear();
  await pool.end();
});

describe("products API", () => {
  it("creates a product", async () => {
    const app = buildApp();
    const res = await app.inject({
      method: "POST",
      url: "/products",
      payload: {
        name: "Mechanical Keyboard",
        description: "A mechanical keyboard",
        priceCents: 8900,
        stock: 25,
      },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().name).toBe("Mechanical Keyboard");
    expect(res.json().description).toBe("A mechanical keyboard");
  });

  it("rejects invalid data", async () => {
    const app = buildApp();
    const res = await app.inject({
      method: "POST",
      url: "/products",
      payload: { name: "X", priceCents: -5, stock: 1 },
    });
    expect(res.statusCode).toBe(400);
  });

  it("returns 404 for an unknown product", async () => {
    const app = buildApp();
    const res = await app.inject({ method: "GET", url: "/products/does-not-exist" });
    expect(res.statusCode).toBe(404);
  });
});