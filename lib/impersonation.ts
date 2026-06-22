import { createHmac, timingSafeEqual } from "crypto";

const TOKEN_TTL_MS = 60_000;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

// Mints a short-lived token authorizing impersonation of targetUserId by adminId.
export function mintImpersonationToken(targetUserId: string, adminId: string): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = `${targetUserId}.${adminId}.${exp}`;
  const sig = sign(payload);
  return Buffer.from(`${payload}.${sig}`).toString("base64url");
}

export type ImpersonationClaim = { targetUserId: string; adminId: string };

// Verifies a token; returns the claim or null if invalid/expired.
export function verifyImpersonationToken(token: string): ImpersonationClaim | null {
  let decoded: string;
  try {
    decoded = Buffer.from(token, "base64url").toString("utf8");
  } catch {
    return null;
  }

  const parts = decoded.split(".");
  if (parts.length !== 4) return null;

  const [targetUserId, adminId, expStr, sig] = parts;
  const payload = `${targetUserId}.${adminId}.${expStr}`;
  const expected = sign(payload);

  const sigBuf = Buffer.from(sig, "hex");
  const expBuf = Buffer.from(expected, "hex");
  if (sigBuf.length !== expBuf.length) return null;
  if (!timingSafeEqual(sigBuf, expBuf)) return null;

  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return null;

  return { targetUserId, adminId };
}
