"use client";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Skeleton } from "../ui/skeleton";
import { getWalletData } from "./utils";
import { CHAINS, type ChainIdHex } from "@/app/constants/chains";

function WalletLoading() {
  return (
    <Card className="flex flex-col items-center p-4 bg-amber-50">
      <div className="flex flex-col items-center gap-2">
        <Image
          src={"/logo-alt.webp"}
          width={120}
          height={120}
          alt="logo"
          priority
        />
        <h1>Pothos Wallet</h1>
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-6 w-100 bg-gray-100" />
        <Skeleton className="h-6 w-100 bg-gray-100" />
        <Skeleton className="h-6 w-100 bg-gray-100" />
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
    <Card className="flex flex-col items-center p-4 bg-amber-50">
      <div className="flex flex-col items-center gap-2">
        <Image
          src={"/logo-alt.webp"}
          width={120}
          height={120}
          alt="logo"
          priority
        />
        <h1>Pothos Wallet</h1>
      </div>
      <div className="flex flex-col gap-2">
        <div>Address: {address}</div>
        <div>Balance: {balance} ETH</div>
        {chain && (
          <p className="bg-green-100 border border-green-200 text-green-950 mx-auto rounded-md p-2">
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
