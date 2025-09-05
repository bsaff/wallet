import crypto from "node:crypto";
import db from "../db";

export function issueNonce() {
  const nonce = crypto.randomBytes(16).toString("hex");
  const nonceHash = crypto.createHash("sha256").update(nonce).digest("hex");
  const issuedAt = Date.now();
  const expiresAt = issuedAt + 1000 * 60 * 5; // 5 minutes

  const stmt = db.prepare(`
    INSERT INTO auth_nonces (nonce, issued_at, expires_at)
    VALUES (?, ?, ?)
  `);

  const res = stmt.run(nonceHash, issuedAt, expiresAt);
  console.log(res);

  return nonce;
}

export function consumeNonce(nonce: string) {
  const stmt = db.prepare(`
    DELETE FROM auth_nonces
    WHERE nonce = ? AND expires_at > ?
  `);

  const nonceHash = crypto.createHash("sha256").update(nonce).digest("hex");

  const row = stmt.run(nonceHash, Date.now());

  if (!row.changes) return { ok: false, reason: "expired-or-used" };

  return { ok: true };
}
