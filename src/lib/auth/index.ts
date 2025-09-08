import { cookies } from "next/headers";
import crypto from "crypto";
import { db } from "./db"; // Adjust import path to your database

export async function isAuthenticated(): Promise<{
  isAuthenticated: boolean;
  userId?: number;
  sessionToken?: string;
}> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("sid")?.value;

    // No session cookie found
    if (!sessionToken) {
      return { isAuthenticated: false };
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
      return { isAuthenticated: false };
    }

    // Check if session has expired
    const now = Date.now();
    if (now > session.expires_at) {
      // Optionally clean up expired session
      db.prepare(`
        DELETE FROM sessions
        WHERE session_token_hash = ?
      `).run(sessionTokenHash);

      return { isAuthenticated: false };
    }

    // Session is valid
    return {
      isAuthenticated: true,
      userId: session.user_id,
      sessionToken,
    };
  } catch (error) {
    console.error("Error checking authentication:", error);
    return { isAuthenticated: false };
  }
}
