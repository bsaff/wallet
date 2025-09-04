"use client";
import { useEffect, useState } from "react";

const SEPOLIA_ID = "0xaa36a7";

const WalletPanel = () => {
  const [EtherS, setEtherS] = useState<typeof import("ethers") | null>(null);
  const [log, setLog] = useState("");
  const [balance, setBalance] = useState("");
  const [address, setAddress] = useState("");
  const [chainId, setChainId] = useState<string>("");
  const [error, setError] = useState("");

  useEffect(() => {
    // Dynamic imports
    import("ethers").then(setEtherS);
  }, []);

  const connectWallet = () => {
    // Request connection
    window.ethereum
      ?.request<string[]>({ method: "eth_requestAccounts" })
      .then((accounts) => {
        // Set local state
        setAddress(accounts?.[0] as string);
        setError("");
        // Check wallet network
        window.ethereum
          ?.request<string>({ method: "eth_chainId" })
          .then((chainId) => {
            setChainId(chainId as string);
          });
      })
      .catch((error) => {
        console.error(error);
        setError(error.message);
      });
  };

  const getBalance = async () => {
    if (!EtherS || !window.ethereum) return;
    const { BrowserProvider, formatEther } = EtherS;
    const web3 = new BrowserProvider(window?.ethereum);
    const bal = await web3.getBalance(address);
    console.log(bal);
    setBalance(formatEther(bal));
  };

  const sendMessage = async () => {
    const message = "Learn Wallet says 'Hello World!'";
    if (!EtherS || !window.ethereum) return;
    const { BrowserProvider } = EtherS;
    const signer = await new BrowserProvider(window.ethereum).getSigner();
    const signature = await signer.signMessage(message);
    fetch("/api/verify", {
      method: "POST",
      body: JSON.stringify({ address, message, signature }),
    })
      .then((res) => res.json())
      .then(console.log);
  };

  return (
    <section>
      <pre className="whitespace-pre-wrap">{log}</pre>
      <div className="flex flex-col gap-2">
        <div>Address: {address || "—"}</div>
        <div>Balance: {balance || "—"} ETH</div>

        {address ? (
          <>
            <button
              type="button"
              className="bg-green-700 p-2 px-2.5 rounded-md font-medium cursor-pointer hover:bg-green-600 transition"
              onClick={getBalance}
            >
              Get Balance
            </button>
            <button
              type="button"
              className="bg-green-700 p-2 px-2.5 rounded-md font-medium cursor-pointer hover:bg-green-600 transition"
              onClick={sendMessage}
            >
              Send a test message
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={connectWallet}
            className="bg-green-700 p-2 px-2.5 rounded-md font-medium cursor-pointer hover:bg-green-600 transition"
          >
            Connect wallet
          </button>
        )}

        {error && (
          <p className="bg-red-100 text-red-900 mx-auto rounded-md p-2">
            {error}
          </p>
        )}
        {chainId && chainId !== SEPOLIA_ID && (
          <p className="bg-red-100 text-red-900 mx-auto rounded-md p-2">
            Please connect to a test net
          </p>
        )}
        {chainId && chainId === SEPOLIA_ID && (
          <p className="bg-green-100 text-green-900 mx-auto rounded-md p-2">
            Connected to Sepolia test net
          </p>
        )}
      </div>
    </section>
  );
};

export default WalletPanel;
