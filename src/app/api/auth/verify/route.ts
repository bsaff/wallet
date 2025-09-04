// app/api/siwe/verify/route.ts
import { NextResponse } from "next/server";
import { SiweMessage } from "siwe";
import { db } from "@/lib/db";
import crypto from "crypto";
import { setSessionCookie } from "@/lib/session"; // you’ll implement this

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

export async function POST(req: Request) {
  try {
    const { message, signature } = await req.json();

    if (typeof message !== "string" || typeof signature !== "string") {
      return NextResponse.json({ error: "Bad payload" }, { status: 400 });
    }

    // 1) Parse message
    const siwe = new SiweMessage(message);

    // 2) Verify incoming host & domain
    const expectedHost = new URL(process.env.NEXT_PUBLIC_HOST ?? "").host;
    const uriHost = new URL(siwe.uri).host;
    if (siwe.domain !== expectedHost || uriHost !== expectedHost) {
      console.log(uriHost, siwe.domain, expectedHost);
      return NextResponse.json(
        { error: "Domain/URI mismatch" },
        { status: 400 },
      );
    }

    return NextResponse.json({});
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Verify failed" },
      { status: 500 },
    );
  }

  //   const allowedChains = (process.env.ALLOWED_CHAINS ?? "1")
  //     .split(",")
  //     .map(Number);
  //   if (!allowedChains.includes(Number(siwe.chainId))) {
  //     return NextResponse.json({ error: "Chain not allowed" }, { status: 400 });
  //   }

  //   // 3) Verify signature (cryptographically)
  //   //    This checks address ↔ signature against the exact message string.
  //   const result = await siwe.verify({
  //     signature,
  //     domain: siwe.domain,
  //     nonce: siwe.nonce,
  //   });
  //   if (!result.success) {
  //     return NextResponse.json({ error: "Signature invalid" }, { status: 401 });
  //   }

  //   // 4) Atomically consume the nonce (delete/mark-used)
  //   const nonceHash = crypto
  //     .createHash("sha256")
  //     .update(siwe.nonce)
  //     .digest("hex");
  //   const now = nowSec();

  //   // one-liner consume: ensure not expired and not already consumed
  //   const stmt = db.prepare(`
  //     UPDATE auth_nonces
  //     SET consumed_at = ?
  //     WHERE nonce_hash = ?
  //       AND consumed_at IS NULL
  //       AND expires_at > ?
  //   `);
  //   const info = stmt.run(now, nonceHash, now);
  //   if (info.changes !== 1) {
  //     return NextResponse.json(
  //       { error: "Nonce expired or already used" },
  //       { status: 401 },
  //     );
  //   }

  //   // 5) Create (or get) user, then create session
  //   const address = siwe.address.toLowerCase();
  //   const user = db
  //     .prepare(
  //       "INSERT INTO users (address, created_at) VALUES (?, ?) ON CONFLICT(address) DO UPDATE SET address=excluded.address RETURNING id, address",
  //     )
  //     .get(address, now);
  //   const session = setSessionCookie(user.id, address); // sets httpOnly cookie on the response

  //   return NextResponse.json(
  //     { address, chainId: Number(siwe.chainId), loggedIn: true },
  //     session,
  //   );
  // } catch (err: any) {
  //   return NextResponse.json(
  //     { error: err?.message || "Verify failed" },
  //     { status: 500 },
  //   );
  // }
}
