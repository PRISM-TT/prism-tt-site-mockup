import {
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
export const opaque = () => randomBytes(32).toString("base64url");
export const otpCode = () => String(randomInt(0, 1000000)).padStart(6, "0");
export const protect = (secret: string, value: string) =>
  createHmac("sha256", secret).update(value).digest("hex");
export function equal(a: string, b: string) {
  return (
    a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))
  );
}
export const hashPassword = (password: string) =>
  Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 65536,
    timeCost: 3,
  });
