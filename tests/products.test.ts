import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { pool } from "../src/db/client.js";
import { productRepository } from "../src/modules/products/product.repository.js";
import { tokenFor } from "./helpers.js";

beforeEach(async () => {
  await productRepository.clear();
});

afterAll(async () => {
  await pool.end();
});

const product = { name: "Mechanical Keyboard", priceCents: 8900, stock: 25 };

describe("products API", () => {
  it("lets an admin create a product", async () => {
    const app = buildApp();
    const token = await tokenFor(app, "admin");
    const res = await app.inject({
      method: "POST",
      url: "/products",
      headers: { authorization: `Bearer ${token}` },
      payload: product,
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().name).toBe("Mechanical Keyboard");
  });

  it("rejects creation without a token (401)", async () => {
    const app = buildApp();
    const res = await app.inject({ method: "POST", url: "/products", payload: product });
    expect(res.statusCode).toBe(401);
  });

  it("rejects creation by a customer (403)", async () => {
    const app = buildApp();
    const token = await tokenFor(app, "customer");
    const res = await app.inject({
      method: "POST",
      url: "/products",
      headers: { authorization: `Bearer ${token}` },
      payload: product,
    });
    expect(res.statusCode).toBe(403);
  });

  it("rejects invalid data from an admin", async () => {
    const app = buildApp();
    const token = await tokenFor(app, "admin");
    const res = await app.inject({
      method: "POST",
      url: "/products",
      headers: { authorization: `Bearer ${token}` },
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