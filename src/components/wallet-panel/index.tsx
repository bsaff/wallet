"use client";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Skeleton } from "../ui/skeleton";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { getWalletData, truncateAddress } from "./utils";
import { CHAINS, type ChainIdHex } from "@/app/constants/chains";

function WalletLoading() {
  return (
    <Card className="flex flex-col items-center p-4">
      <div className="flex flex-col items-center gap-4">
        <Image
          src={"/logo-alt.webp"}
          width={100}
          height={100}
          alt="logo"
          priority
        />
        <h1>Pothos Wallet</h1>
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-6 w-70 bg-gray-100" />
        <Skeleton className="h-6 w-70 bg-gray-100" />
        <Skeleton className="h-6 w-70 bg-gray-100" />
      </div>
    </Card>
  );
}

const WalletPanel = () => {
  const [error, setError] = useState("");
  const [state, setState] = useState<{
    address?: string;
    balance?: string;
    chainId?: string;
  }>({});

  const { address, balance, chainId } = state;
  const chain = chainId ? CHAINS[chainId as ChainIdHex] : undefined;

  useEffect(() => {
    getWalletData()
      .then(setState)
      .catch((e) => {
        console.log(e);
        setError("Failed to connect wallet");
      });
  }, []);

  if (!address && !error) return <WalletLoading />;

  return (
    <Card className="flex flex-col items-center p-4 ">
      <div className="flex flex-col items-center gap-4">
        <Image
          src={"/logo-alt.webp"}
          width={100}
          height={100}
          alt="logo"
          priority
        />
        <h1 className="font-bold">Pothos Wallet</h1>
      </div>
      <div className="flex flex-col gap-4 w-full">
        <div className="flex justify-between w-full gap-8 items-center">
          <span>Address</span>
          <span className="inline-flex items-center gap-2">
            <span>{address ? truncateAddress(address) : ""}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Copy address"
              title="Copy address"
              disabled={!address}
              onClick={() => {
                if (address) {
                  navigator.clipboard
                    .writeText(address)
                    .then(() => {
                      console.log("t");
                      toast("✅ Address copied", {});
                    })
                    .catch(() => {});
                }
              }}
            >
              <Copy className="size-4" />
            </Button>
          </span>
        </div>
        <div className="flex justify-between w-full">
          <span>Balance</span>
          <span>{balance} ETH</span>
        </div>
        {chain && (
          <p className="bg-lime-100 border border-lime-200 mx-auto rounded-md p-2">
            Connected to {chain.label}
          </p>
        )}
        {error && (
          <p className="bg-red-100 border border-red-200 text-red-950 mx-auto rounded-md p-2">
            {error}
          </p>
        )}
      </div>
    </Card>
  );
};

export default WalletPanel;
