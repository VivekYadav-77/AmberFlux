import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const databaseFile = process.env.NODE_ENV === "test" ? "test.db" : "dev.db";
const databaseDir = path.join(process.cwd(), "prisma");
const databasePath = path.join(databaseDir, databaseFile);

mkdirSync(databaseDir, { recursive: true });

export const db = new DatabaseSync(databasePath);
db.exec("PRAGMA foreign_keys = ON");

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS quote_requests (
      id TEXT PRIMARY KEY,
      customer TEXT NOT NULL,
      project TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      estimated_value REAL NOT NULL,
      created_date TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_quote_customer ON quote_requests(customer);
    CREATE INDEX IF NOT EXISTS idx_quote_project ON quote_requests(project);
    CREATE INDEX IF NOT EXISTS idx_quote_status ON quote_requests(status);

    CREATE TABLE IF NOT EXISTS analysis_results (
      quote_id TEXT PRIMARY KEY,
      risk TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      missing_items TEXT NOT NULL,
      analyzed_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (quote_id) REFERENCES quote_requests(id) ON DELETE CASCADE
    );
  `);
}

export function closeDatabase() {
  db.close();
}
