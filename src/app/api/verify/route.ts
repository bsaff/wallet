import { verifyMessage } from "ethers";
import type { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { message, address, signature } = body;
  const signedAddress = verifyMessage(message, signature);
  const verified = signedAddress.toLowerCase() === address.toLowerCase();
  return Response.json({ verified });
}
