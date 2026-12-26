import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "webnex_admin";
function signature(value: string) { return createHmac("sha256", process.env.ADMIN_SESSION_SECRET ?? "").update(value).digest("hex"); }

export function validAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !process.env.ADMIN_SESSION_SECRET) return false;
  const suppliedHash = createHmac("sha256", process.env.ADMIN_SESSION_SECRET).update(password).digest();
  const expectedHash = createHmac("sha256", process.env.ADMIN_SESSION_SECRET).update(expected).digest();
  return timingSafeEqual(suppliedHash, expectedHash);
}

export async function setAdminSession() {
  const expires = String(Date.now() + 1000 * 60 * 60 * 12);
  const value = `${expires}.${signature(expires)}`;
  (await cookies()).set(cookieName, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 12 });
}

export async function clearAdminSession() { (await cookies()).delete(cookieName); }

export async function isAdminAuthenticated() {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return false;
  const [expires, received] = value.split(".");
  if (!expires || !received || Number(expires) < Date.now()) return false;
  const expected = signature(expires);
  if (received.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}
