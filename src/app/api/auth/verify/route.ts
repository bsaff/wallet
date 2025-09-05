// app/api/siwe/verify/route.ts
import { NextResponse } from "next/server";
import { SiweMessage } from "siwe";
import { consumeNonce } from "@/lib/auth/nonce";
import db from "@/lib/db";
import { createSessionCookie } from "@/lib/auth/session";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const { message, signature } = await req.json();

    if (typeof message !== "string" || typeof signature !== "string") {
      return NextResponse.json({ error: "Bad payload" }, { status: 400 });
    }

    // Parse message
    const siwe = new SiweMessage(message);

    // Verify incoming host & domain
    const expectedHost = new URL(process.env.NEXT_PUBLIC_HOST ?? "").host;
    const uriHost = new URL(siwe.uri).host;
    if (siwe.domain !== expectedHost || uriHost !== expectedHost) {
      console.log(uriHost, siwe.domain, expectedHost);
      return NextResponse.json(
        { error: "Domain/URI mismatch" },
        { status: 400 },
      );
    }

    // Verify signature
    const verifyResult = await siwe.verify({
      signature,
      domain: siwe.domain,
      nonce: siwe.nonce,
    });

    if (!verifyResult.success) {
      return NextResponse.json({ error: "Signature invalid" }, { status: 401 });
    }

    const result = consumeNonce(siwe.nonce);

    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 401 });
    }

    // Upsert user
    const address = siwe.address.toLowerCase();
    const user = db
      .prepare(
        "INSERT INTO users (address, created_at) VALUES (?, ?) ON CONFLICT(address) DO UPDATE SET address=excluded.address RETURNING id, address",
      )
      .get(address, Date.now());

    // Create session
    const ttl = 60 * 60 * 24;
    const sessionId = createSessionCookie(user.id, ttl); // sets httpOnly cookie on the response
    const cookieStore = await cookies();
    cookieStore.set("sid", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ttl,
    });

    return NextResponse.json({
      address,
      chainId: Number(siwe.chainId),
      loggedIn: true,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Verify failed" },
      { status: 500 },
    );
  }
}
