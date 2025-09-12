"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithEthereum } from "./utils";

export default function Login() {
  const router = useRouter();
  const [state, action, isPending] = useActionState(signInWithEthereum, {
    success: false,
    error: null,
  });

  useEffect(() => {
    if (state.success) {
      router.push("/");
    }
  }, [state.success, router]);

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <Card className="flex flex-col items-center p-4 w-3xs gap-2">
          <div className="flex flex-col gap-4 items-center">
            <Image
              src="/logo-alt.webp"
              width={100}
              height={100}
              alt="Pothos Wallet logo"
              priority
            />
            <div className="flex flex-col gap-2 items-center">
              <h1 className="text-center">Pothos</h1>
              <p className="text-center text-gray-700 m-0">
                A simple wallet for your Ethereum
              </p>
            </div>
            <form action={action}>
              <Button
                type="submit"
                disabled={isPending || state.success}
                className="flex items-center gap-2 text-lg"
              >
                <Image
                  src="/eth.webp"
                  alt="Ethereum"
                  width={20}
                  height={20}
                  priority
                />
                {isPending || state.success ? "Signing in..." : "Sign in"}
              </Button>
              {state.error ? <p>{state.error}</p> : null}
            </form>
          </div>
        </Card>
      </main>
      <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center"></footer>
    </div>
  );
}
