"use client";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Skeleton } from "../ui/skeleton";
import { getWalletData } from "./utils";

const SEPOLIA_HEX_ID = "0xaa36a7";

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
  const [state, setState] = useState<{
    address?: string;
    balance?: string;
    chainId?: string;
  }>({});

  const { address, balance, chainId } = state;

  useEffect(() => {
    getWalletData().then(setState);
  }, []);

  if (!address) return <WalletLoading />;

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

        {chainId !== SEPOLIA_HEX_ID && (
          <p className="bg-red-100 text-red-900 mx-auto rounded-md p-2">
            Please connect to a test net
          </p>
        )}
        {chainId === SEPOLIA_HEX_ID && (
          <p className="bg-green-100 text-green-900 mx-auto rounded-md p-2">
            Connected to Sepolia test net
          </p>
        )}
      </div>
    </Card>
  );
};

export default WalletPanel;
