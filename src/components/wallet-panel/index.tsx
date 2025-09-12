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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const switchChain = async (targetChainId: ChainIdHex) => {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: targetChainId }],
      });

      // Refresh wallet data after chain switch
      const newData = await getWalletData();
      setState(newData);
      toast("✅ Chain switched successfully");
    } catch (error: unknown) {
      // If chain is not added to wallet, try to add it
      if ((error as { code?: number }).code === 4902) {
        const targetChain = CHAINS[targetChainId];
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: targetChainId,
                chainName: targetChain.label,
                rpcUrls: targetChain.rpcUrls,
                nativeCurrency: targetChain.nativeCurrency,
                blockExplorerUrls: targetChain.explorerUrls,
              },
            ],
          });

          // Refresh wallet data after adding chain
          const newData = await getWalletData();
          setState(newData);
          toast("✅ Chain added and switched successfully");
        } catch (addError) {
          console.error("Failed to add chain:", addError);
          toast("❌ Failed to add chain");
        }
      } else {
        console.error("Failed to switch chain:", error);
        toast("❌ Failed to switch chain");
      }
    }
  };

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
          <span className="font-semibold">{balance} ETH</span>
        </div>
        {chain && (
          <div className="flex justify-between w-full items-center">
            <span>Chain</span>
            <Select value={chainId} onValueChange={switchChain}>
              <SelectTrigger className="w-fit">
                <SelectValue placeholder="Select chain" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(CHAINS).map((chainOption) => (
                  <SelectItem key={chainOption.key} value={chainOption.key}>
                    {chainOption.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
