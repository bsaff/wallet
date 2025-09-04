// app/api/siwe/verify/route.ts
import { NextResponse } from "next/server";
import { SiweMessage } from "siwe";
import crypto, { verify } from "crypto";
import { consumeNonce } from "@/lib/auth/nonce";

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

    // 3) Verify signature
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

    return NextResponse.json({});
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Verify failed" },
      { status: 500 },
    );
  }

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
