import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";

const JSON_PATH = path.join(process.cwd(), "data", "portfolio.json");

function readLocalJson() {
  return JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
}

async function ensureTableAndSeed(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_data (
      id INTEGER PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  const rows = await sql`SELECT data FROM portfolio_data WHERE id = 1`;
  if (rows.length === 0) {
    const seed = readLocalJson();
    await sql`
      INSERT INTO portfolio_data (id, data)
      VALUES (1, ${JSON.stringify(seed)}::jsonb)
      ON CONFLICT (id) DO NOTHING
    `;
    return seed;
  }
  return rows[0].data;
}

export async function getPortfolio() {
  if (!process.env.DATABASE_URL) {
    return readLocalJson();
  }
  const sql = neon(process.env.DATABASE_URL);
  return await ensureTableAndSeed(sql);
}

export async function savePortfolio(data) {
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_data (
        id INTEGER PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    await sql`
      INSERT INTO portfolio_data (id, data, updated_at)
      VALUES (1, ${JSON.stringify(data)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    `;
  }
  try {
    fs.writeFileSync(JSON_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
  } catch {
    // Ignore read-only filesystem errors in serverless environments (e.g. Vercel)
  }
}
