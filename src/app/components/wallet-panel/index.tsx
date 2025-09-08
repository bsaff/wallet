"use client";
import { Card } from "@/components/ui/card";
import { BrowserProvider, formatEther } from "ethers";
import Image from "next/image";
import { useEffect, useState } from "react";

const SEPOLIA_HEX_ID = "0xaa36a7";

const WalletPanel = () => {
  const [balance, setBalance] = useState("");
  const [address, setAddress] = useState("");
  const [chainId, setChainId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const connectWallet = async () => {
      try {
        if (!window.ethereum) {
          throw new Error("No wallet found");
        }

        // Get account and chain info
        const [accounts, currentChainId] = await Promise.all([
          window.ethereum.request({ method: "eth_requestAccounts" }),
          window.ethereum.request({ method: "eth_chainId" }),
        ]);

        const userAddress = (accounts as string[])[0];
        setAddress(userAddress);
        setChainId(currentChainId as string);
        setError("");

        // Get balance
        const provider = new BrowserProvider(window.ethereum);
        const balance = await provider.getBalance(userAddress);
        setBalance(formatEther(balance));
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
      }
    };
    connectWallet();
  }, []);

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
        <div>Address: {address || "—"}</div>
        <div>Balance: {balance || "—"} ETH</div>

        {error && (
          <p className="bg-red-100 text-red-900 mx-auto rounded-md p-2">
            {error}
          </p>
        )}
        {chainId && chainId !== SEPOLIA_HEX_ID && (
          <p className="bg-red-100 text-red-900 mx-auto rounded-md p-2">
            Please connect to a test net
          </p>
        )}
        {chainId && chainId === SEPOLIA_HEX_ID && (
          <p className="bg-green-100 text-green-900 mx-auto rounded-md p-2">
            Connected to Sepolia test net
          </p>
        )}
      </div>
    </Card>
  );
};

export default WalletPanel;
