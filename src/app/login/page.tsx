"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { SiweMessage } from "siwe";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const SEPOLIA_CHAIN_ID = 11155111;

function createSiweMessage(address: string, statement: string, nonce: string) {
  const scheme = window.location.protocol.slice(0, -1);
  const domain = window.location.host;
  const origin = window.location.origin;

  const message = new SiweMessage({
    scheme,
    domain,
    address,
    statement,
    uri: origin,
    version: "1",
    chainId: SEPOLIA_CHAIN_ID,
    nonce,
  });

  return message.prepareMessage();
}

export default function Login() {
  const [EtherS, setEtherS] = useState<typeof import("ethers") | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    import("ethers").then(setEtherS);
  }, []);

  const signInWithEthereum = async () => {
    if (!EtherS || !window.ethereum) return;

    setIsLoading(true);
    try {
      const { BrowserProvider } = EtherS;

      // Get provider and signer in one go
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // Get address directly from signer (already checksummed)
      const address = await signer.getAddress();

      // Get nonce from server
      const nonce = await fetch("/api/auth/nonce", { method: "POST" })
        .then((res) => res.json())
        .then((res) => res.nonce);

      // Create and sign message
      const statement = "Testing Ethereum-based Authentication!";
      const message = createSiweMessage(address, statement, nonce);
      const signature = await signer.signMessage(message);

      // Verify signature
      await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, signature }),
        credentials: "include",
      });

      await router.push("/");
      return;
    } catch (error) {
      console.error("Authentication failed:", error);
      throw error;
    }
  };

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <Card className="flex flex-col items-center p-4 w-3xs bg-amber-50 gap-2">
          <div className="flex flex-col gap-2 items-center">
            <Image
              src="/logo-alt.webp"
              width={120}
              height={120}
              alt="Pothos Wallet logo"
            />
            <div>
              <h1 className="text-center">Pothos</h1>
              <p className="text-center text-gray-700 m-0">
                A simple wallet for your Ethereum
              </p>
            </div>
          </div>
          <Button
            onClick={signInWithEthereum}
            disabled={isLoading || !EtherS}
            className="flex items-center gap-2 text-lg"
          >
            <Image src="/eth.webp" alt="Ethereum" width={20} height={20} />
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </Card>
      </main>
      <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center"></footer>
    </div>
  );
}
