import crypto from "node:crypto";
import db from "../db";

export function createSessionCookie(userId: number, ttlSec = 60 * 60 * 24) {
  const raw = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");

  const created = Date.now();
  const expires = created + ttlSec;

  db.prepare(`
    INSERT INTO sessions (user_id, session_token_hash, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(userId, hash, created, expires);

  return raw;
}
