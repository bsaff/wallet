import { NextResponse } from "next/server";
import { issueNonce } from "@/lib/auth/nonce";

export async function POST() {
  const nonce = issueNonce();
  return NextResponse.json({ nonce });
}
