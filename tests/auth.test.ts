import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { pool } from "../src/db/client.js";
import { userRepository } from "../src/modules/auth/user.repository.js";

beforeEach(async () => {
  await userRepository.clear();
});

afterAll(async () => {
  await pool.end();
});

const creds = { email: "Imad@Example.com", password: "supersecret123" };

describe("auth API", () => {
  it("registers a user and never returns the password", async () => {
    const app = buildApp();
    const res = await app.inject({ method: "POST", url: "/auth/register", payload: creds });
    expect(res.statusCode).toBe(201);
    expect(res.json().email).toBe("imad@example.com");
    expect(res.json().passwordHash).toBeUndefined();
  });

  it("rejects a duplicate email", async () => {
    const app = buildApp();
    await app.inject({ method: "POST", url: "/auth/register", payload: creds });
    const res = await app.inject({ method: "POST", url: "/auth/register", payload: creds });
    expect(res.statusCode).toBe(409);
  });

  it("rejects a short password", async () => {
    const app = buildApp();
    const res = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { email: "a@b.com", password: "short" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("logs in and accesses /auth/me with the token", async () => {
    const app = buildApp();
    await app.inject({ method: "POST", url: "/auth/register", payload: creds });
    const login = await app.inject({ method: "POST", url: "/auth/login", payload: creds });
    expect(login.statusCode).toBe(200);

    const me = await app.inject({
      method: "GET",
      url: "/auth/me",
      headers: { authorization: `Bearer ${login.json().token}` },
    });
    expect(me.statusCode).toBe(200);
    expect(me.json().role).toBe("customer");
  });

  it("rejects a wrong password and a missing token", async () => {
    const app = buildApp();
    await app.inject({ method: "POST", url: "/auth/register", payload: creds });
    const bad = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { ...creds, password: "wrong-password" },
    });
    expect(bad.statusCode).toBe(401);

    const me = await app.inject({ method: "GET", url: "/auth/me" });
    expect(me.statusCode).toBe(401);
  });
});