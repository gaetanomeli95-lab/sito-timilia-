import { createHmac, timingSafeEqual } from "crypto";

/**
 * Link di conferma della newsletter firmato: nessuna tabella in più nel
 * database. Il link contiene email e data, firmati con una chiave segreta
 * del server, e vale 7 giorni.
 */
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function secret(): string {
  const key = process.env.NEWSLETTER_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Nessuna chiave per firmare la conferma newsletter");
  return key;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`newsletter:${payload}`).digest("base64url");
}

export function createNewsletterToken(email: string): { e: string; t: string } {
  const payload = Buffer.from(JSON.stringify({ email, ts: Date.now() })).toString("base64url");
  return { e: payload, t: sign(payload) };
}

export function readNewsletterToken(e: string, t: string): string | null {
  try {
    const expected = Buffer.from(sign(e));
    const given = Buffer.from(t);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    const { email, ts } = JSON.parse(Buffer.from(e, "base64url").toString("utf8"));
    if (typeof email !== "string" || typeof ts !== "number") return null;
    if (Date.now() - ts > MAX_AGE_MS) return null;
    return email;
  } catch {
    return null;
  }
}
