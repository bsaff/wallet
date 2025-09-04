export type Nonce = {
  nonce: string; // primary key, random string, 128-bit
  issued_at: number; // unix timestamp (seconds)
  expires_at: number; // unix timestamp (seconds)
};
