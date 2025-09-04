"use client";
import { useEffect, useState } from "react";
import { SiweMessage } from "siwe";

const SEPOLIA_HEX_ID = "0xaa36a7";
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

  const signInWithEthereum = async () => {
    if (!EtherS || !window.ethereum) return;
    const { BrowserProvider } = EtherS;
    const signer = await new BrowserProvider(window.ethereum).getSigner();

    // Create message
    const statement = "Testing Ethereum-based Authentication!";
    const _address = EtherS.getAddress(address); // <-- EIP-55 checksum
    const nonce = await fetch("/api/auth/nonce", { method: "POST" })
      .then((res) => res.json())
      .then((res) => res.nonce);
    const message = createSiweMessage(_address, statement, nonce);
    const signature = await signer.signMessage(message);

    // Verify it
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      body: JSON.stringify({ message, signature }),
      credentials: "include", // For cookie receipt
    }).then((res) => res.json());
    console.log(res);

    return res;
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
              onClick={signInWithEthereum}
            >
              Sign in with Ethereum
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
    </section>
  );
};

export default WalletPanel;
