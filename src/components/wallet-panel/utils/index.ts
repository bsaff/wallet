import { BrowserProvider, formatEther } from "ethers";

export async function getWalletData() {
  if (typeof window !== "object" || !window.ethereum) {
    return {};
  }

  // Get account and chain info
  const [accounts, currentChainId] = await Promise.all([
    window.ethereum.request({ method: "eth_requestAccounts" }),
    window.ethereum.request({ method: "eth_chainId" }),
  ]);

  const userAddress = (accounts as string[])[0];
  const chainId = currentChainId as string;

  // Get balance
  const provider = new BrowserProvider(window.ethereum);
  const balance = await provider.getBalance(userAddress);
  const formattedBalance = formatEther(balance);

  return {
    address: userAddress,
    balance: formattedBalance,
    chainId,
  };
}
