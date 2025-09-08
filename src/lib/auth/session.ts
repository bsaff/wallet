import crypto from "node:crypto";
import { cookies } from "next/headers";
import db from "../db";

export function createSessionCookie(userId: number, ttlSec = 60 * 60 * 24) {
  const raw = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");

  const created = Date.now();
  const expires = created + 1000 * ttlSec;

  db.prepare(`
    INSERT INTO sessions (user_id, session_token_hash, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(userId, hash, created, expires);

  return raw;
}

export async function isAuthenticated(): Promise<{
  userId?: number;
}> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("sid")?.value;

    // No session cookie found
    if (!sessionToken) {
      return {};
    }

    // Hash the session token to compare with database
    const sessionTokenHash = crypto
      .createHash("sha256")
      .update(sessionToken)
      .digest("hex");

    // Query the database for the session
    const session = db
      .prepare(`
      SELECT user_id, expires_at
      FROM sessions
      WHERE session_token_hash = ?
    `)
      .get(sessionTokenHash) as
      | { user_id: number; expires_at: number }
      | undefined;

    // Session not found in database
    if (!session) {
      return {};
    }

    // Check if session has expired
    const now = Date.now();
    if (now > session.expires_at) {
      // Optionally clean up expired session
      db.prepare(`
        DELETE FROM sessions
        WHERE session_token_hash = ?
      `).run(sessionTokenHash);

      return {};
    }

    // Session is valid
    return {
      userId: session.user_id,
    };
  } catch (error) {
    console.error("Error checking authentication:", error);
    return {};
  }
}
