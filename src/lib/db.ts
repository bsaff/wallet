import path from "node:path";
import Database from "better-sqlite3";

const db = new Database(path.join(process.cwd(), "main.db"));

// Ensure table exists
db.exec(`
  CREATE TABLE IF NOT EXISTS auth_nonces (
    nonce TEXT PRIMARY KEY,
    issued_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )
`);

export default db;
