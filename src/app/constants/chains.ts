// chains.ts
export type ChainSlug = "mainnet" | "sepolia" | "base" | "optimism";
export type ChainIdHex = `0x${string}`;

export const CHAINS: Record<
  ChainIdHex,
  {
    key: ChainIdHex;
    slug: ChainSlug;
    label: string;
    dec: number;
    rpcUrls: string[];
    explorerUrls: string[];
    nativeCurrency: { name: string; symbol: string; decimals: number };
  }
> = {
  "0x1": {
    key: "0x1",
    slug: "mainnet",
    label: "Ethereum",
    dec: 1,
    rpcUrls: ["https://rpc.ankr.com/eth"],
    explorerUrls: ["https://etherscan.io"],
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  },
  "0xaa36a7": {
    key: "0xaa36a7",
    slug: "sepolia",
    label: "Sepolia",
    dec: 11155111,
    rpcUrls: ["https://rpc.sepolia.org"],
    explorerUrls: ["https://sepolia.etherscan.io"],
    nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
  },
  "0x2105": {
    key: "0x2105",
    slug: "base",
    label: "Base",
    dec: 8453,
    rpcUrls: ["https://mainnet.base.org"],
    explorerUrls: ["https://basescan.org"],
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  },
  "0xa": {
    key: "0xa",
    slug: "optimism",
    label: "Optimism",
    dec: 10,
    rpcUrls: ["https://mainnet.optimism.io"],
    explorerUrls: ["https://optimistic.etherscan.io"],
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  },
};
