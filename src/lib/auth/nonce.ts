import crypto from "node:crypto";
import type { Nonce } from "@/_types/auth/nonce";
import db from "../db";

function now() {
  return Math.floor(Date.now() / 1000); // seconds
}

export function issueNonce() {
  const nonce = crypto.randomBytes(16).toString("hex");
  const nonceHash = crypto.createHash("sha256").update(nonce).digest("hex");
  const issuedAt = now();
  const expiresAt = issuedAt + 300; // 5 minutes

  const stmt = db.prepare(`
    INSERT INTO auth_nonces (nonce, issued_at, expires_at)
    VALUES (?, ?, ?)
  `);

  stmt.run(nonceHash, issuedAt, expiresAt);

  return nonce;
}

export function useNonce(nonce: string) {
  const stmt = db.prepare(`
    DELETE FROM auth_nonces
    WHERE nonce = ? AND expires_at > ?
    RETURNING *
  `);

  const nonceHash = crypto.createHash("sha256").update(nonce).digest("hex");

  const row = stmt.get(nonceHash, now()) as Nonce | undefined;
  if (!row) return { ok: false, reason: "expired-or-used" };

  return { ok: true, nonce: row.nonce };
}
