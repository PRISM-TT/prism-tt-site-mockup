import { z } from "zod";
const schema = z.object({
  DATABASE_URL: z
    .string()
    .url()
    .refine((v) => /^postgres(ql)?:/.test(v), "Use a PostgreSQL URL"),
  FRONTEND_ORIGIN: z
    .string()
    .url()
    .refine(
      (v) => /^https?:/.test(v) && new URL(v).origin === v,
      "Use an exact origin without a path",
    ),
  TOKEN_SECRET: z.string().min(32),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  COOKIE_SAME_SITE: z.enum(["lax", "none"]).default("lax"),
  OTP_DELIVERY_MODE: z.enum(["unconfigured", "dummy"]).default("unconfigured"),
  EVENT_START: z.iso.datetime({ offset: true }).optional(),
  EVENT_END: z.iso.datetime({ offset: true }).optional(),
});
export function loadConfig(
  env: Record<string, string | undefined> = process.env,
) {
  const parsed = schema.safeParse(env);
  if (!parsed.success)
    throw new Error(
      `Invalid backend configuration: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`,
    );
  const c = parsed.data;
  if (c.NODE_ENV === "production" && c.OTP_DELIVERY_MODE === "dummy")
    throw new Error(
      "Dummy OTP delivery is only available in development or isolated tests",
    );
  if (
    !!c.EVENT_START !== !!c.EVENT_END ||
    (c.EVENT_START &&
      c.EVENT_END &&
      Date.parse(c.EVENT_END) <= Date.parse(c.EVENT_START))
  )
    throw new Error("Set both event timestamps with end after start");
  if (c.COOKIE_SAME_SITE === "none" && c.NODE_ENV !== "production")
    throw new Error("Cross-site cookies require production HTTPS");
  if (c.NODE_ENV === "production" && !c.FRONTEND_ORIGIN.startsWith("https://"))
    throw new Error("Production frontend must use HTTPS");
  return c;
}
export type Config = ReturnType<typeof loadConfig>;
