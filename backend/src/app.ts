import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { rateLimit } from "express-rate-limit";
import { z, ZodError } from "zod";
import { Auth } from "./auth";
import { Teams } from "./teams";
import { HttpError } from "./errors";
import type { Config } from "./config";
import type { Database } from "./db";
import { unconfiguredDelivery, type Delivery } from "./delivery";
import {
  REGISTRATION_PATTERN,
  REGISTRATION_MESSAGE,
} from "../../shared/registration";
const number = z
  .string()
  .trim()
  .regex(REGISTRATION_PATTERN, REGISTRATION_MESSAGE);
const password = z
  .string()
  .min(12, "Use at least 12 characters")
  .max(128, "Use at most 128 characters");
const purposeSchema = z.enum(["activation", "reset"]);
export function createApp(
  config: Config,
  db: Database,
  delivery: Delivery = unconfiguredDelivery,
) {
  if (config.NODE_ENV === "production" && delivery.mode === "dummy")
    throw new Error("Dummy OTP delivery cannot be used in production");
  const app = express(),
    auth = new Auth(db, config.TOKEN_SECRET, delivery),
    teams = new Teams(db);
  const cookieName =
    config.NODE_ENV === "production" ? "__Host-triad_session" : "triad_session";
  const cookieOptions = {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: config.COOKIE_SAME_SITE,
    path: "/",
  } as const;
  const token = (req: Request) => {
    const raw = req.headers.cookie
      ?.split(";")
      .map((v) => v.trim())
      .find((v) => v.startsWith(`${cookieName}=`))
      ?.slice(cookieName.length + 1);
    return raw && /^[A-Za-z0-9_-]{43}$/.test(raw) ? raw : undefined;
  };
  app.disable("x-powered-by");
  // Configure proxy trust only in deployment with known trusted proxy IPs, never trust all.
  app.use((req, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    });
    const origin = req.headers.origin;
    if (origin === config.FRONTEND_ORIGIN) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.vary("Origin");
    }
    if (req.method === "OPTIONS") {
      if (origin !== config.FRONTEND_ORIGIN)
        return next(
          new HttpError(403, "ORIGIN_DENIED", "This origin is not allowed."),
        );
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,DELETE,OPTIONS",
      );
      return res.sendStatus(204);
    }
    if (
      !["GET", "HEAD"].includes(req.method) &&
      origin !== config.FRONTEND_ORIGIN
    )
      return next(
        new HttpError(403, "ORIGIN_DENIED", "This origin is not allowed."),
      );
    if (!["GET", "HEAD"].includes(req.method) && !req.is("application/json"))
      return next(new HttpError(415, "JSON_REQUIRED", "Send JSON data."));
    next();
  });
  app.use(express.json({ limit: "8kb" }));
  const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({
        error: {
          code: "RATE_LIMITED",
          message: "Too many attempts. Please try again later.",
        },
      }),
  });
  app.use("/api/v1/auth", authLimit);
  // Rate-limit expensive authentication attempts, not ordinary session refreshes.
  app.post("/api/v1/sessions", authLimit);
  app.get("/health/live", (_req, res) => res.json({ status: "ok" }));
  app.get("/health/ready", async (_req, res) => {
    await db.query("select 1 from triad.users limit 1");
    res.json({
      status: "ok",
      emailDelivery:
        delivery.mode === "dummy"
          ? "dummy"
          : delivery.available
            ? "configured"
            : "unavailable",
    });
  });
  app.post("/api/v1/auth/:purpose/request-otp", async (req, res) => {
    const purpose = purposeSchema.parse(req.params.purpose);
    const body = z
      .object({ registrationNumber: number })
      .strict()
      .parse(req.body);
    res.json(await auth.request(purpose, body.registrationNumber));
  });
  app.post("/api/v1/auth/:purpose/verify-otp", async (req, res) => {
    const purpose = purposeSchema.parse(req.params.purpose);
    const body = z
      .object({
        challengeId: z.uuid(),
        otp: z.string().regex(/^\d{6}$/, "Enter the six-digit code"),
      })
      .strict()
      .parse(req.body);
    res.json(await auth.verify(purpose, body.challengeId, body.otp));
  });
  app.post("/api/v1/auth/:purpose/password", async (req, res) => {
    const purpose = purposeSchema.parse(req.params.purpose);
    const body = z
      .object({ grant: z.string().regex(/^[A-Za-z0-9_-]{43}$/), password })
      .strict()
      .parse(req.body);
    await auth.password(purpose, body.grant, body.password);
    res.clearCookie(cookieName, cookieOptions);
    res.sendStatus(204);
  });
  app.post("/api/v1/sessions", async (req, res) => {
    const body = z
      .object({
        registrationNumber: number,
        password: z.string().min(1).max(128),
      })
      .strict()
      .parse(req.body);
    const result = await auth.login(body.registrationNumber, body.password);
    await auth.logout(token(req)); // rotate an existing session on successful login
    res.cookie(cookieName, result.token, {
      ...cookieOptions,
      maxAge: 12 * 60 * 60 * 1000,
    });
    res.json(result.participant);
  });
  app.get("/api/v1/sessions/current", async (req, res) =>
    res.json(await auth.me(token(req))),
  );
  app.delete("/api/v1/sessions/current", async (req, res) => {
    await auth.logout(token(req));
    res.clearCookie(cookieName, cookieOptions);
    res.sendStatus(204);
  });
  app.put("/api/v1/participants/current/username", async (req, res) => {
    const p = await auth.me(token(req));
    const body = z
      .object({
        username: z
          .string()
          .trim()
          .toLowerCase()
          .min(3, "Use 3–24 characters")
          .max(24, "Use 3–24 characters")
          .regex(/^[a-z0-9_]+$/, "Use only letters, numbers and underscores"),
      })
      .strict()
      .parse(req.body);
    res.json(await auth.setUsername(p, body.username));
  });
  app.get("/api/v1/teams", async (req, res) => {
    const cursor = z.string().max(100).optional().parse(req.query.cursor);
    res.json(await teams.list(cursor));
  });
  app.get("/api/v1/teams/:id", async (req, res) =>
    res.json(await teams.get(z.string().min(1).max(100).parse(req.params.id))),
  );
  app.get("/api/v1/my-team", async (req, res) =>
    res.json(await teams.assigned(await auth.me(token(req)))),
  );
  app.put("/api/v1/my-team/name", async (req, res) => {
    const p = await auth.me(token(req));
    const body = z
      .object({
        name: z
          .string()
          .trim()
          .min(2, "Use 2–60 characters")
          .max(60, "Use 2–60 characters")
          .regex(/^[^\p{Cc}\p{Cf}]+$/u, "Remove control characters"),
      })
      .strict()
      .parse(req.body);
    res.json(await teams.name(p, body.name));
  });
  app.get("/api/v1/event", (_req, res) =>
    res.json({
      startsAt: config.EVENT_START ?? null,
      endsAt: config.EVENT_END ?? null,
      serverTime: new Date().toISOString(),
    }),
  );
  app.use((_req, _res, next) =>
    next(new HttpError(404, "NOT_FOUND", "This endpoint does not exist.")),
  );
  app.use(
    (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (error instanceof ZodError) {
        const fields = Object.fromEntries(
          error.issues.map((i) => [i.path.join(".") || "request", i.message]),
        );
        return res.status(400).json({
          error: {
            code: "VALIDATION",
            message: Object.values(fields).join(". "),
            fields,
          },
        });
      }
      if (error instanceof HttpError)
        return res.status(error.status).json({
          error: {
            code: error.code,
            message: error.message,
            ...(error.fields ? { fields: error.fields } : {}),
          },
        });
      if (
        typeof error === "object" &&
        error &&
        "type" in error &&
        (error.type === "entity.parse.failed" ||
          error.type === "entity.too.large")
      )
        return res.status(error.type === "entity.too.large" ? 413 : 400).json({
          error: {
            code: "INVALID_BODY",
            message: "Send a valid JSON request within 8 KB.",
          },
        });
      // Never log raw requests, credentials, database connection strings, or SQL parameters.
      console.error("API request failed");
      res.status(503).json({
        error: {
          code: "UNAVAILABLE",
          message: "The service is unavailable. Please try again later.",
        },
      });
    },
  );
  return app;
}
