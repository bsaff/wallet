import { SiweMessage } from "siwe";
import { ethers } from "ethers";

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

export async function signInWithEthereum() {
  if (!window.ethereum) {
    throw new Error("No Ethereum wallet found");
  }

  try {
    const { BrowserProvider } = ethers;
    const provider = new BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    const nonce = await fetch("/api/auth/nonce", { method: "POST" })
      .then((res) => res.json())
      .then((res) => res.nonce);

    const statement = "Testing Ethereum-based Authentication!";
    const message = createSiweMessage(address, statement, nonce);
    const signature = await signer.signMessage(message);

    await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, signature }),
      credentials: "include",
    });

    return { success: true, error: null };
  } catch (error) {
    console.error("Authentication failed:", error);
    return {
      success: false,
      error: "Authentication failed",
    };
  }
}
