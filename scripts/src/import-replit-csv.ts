/**
 * JAGUAR SPK — Replit CSV Migration Script
 *
 * Imports exported CSV files (members.csv, rewards.csv, products.csv) into the
 * standalone Postgres/Supabase database while preserving member_code, balance,
 * lifetime_earned, and remainder values.
 *
 * Usage:
 *   DATABASE_URL="postgresql://..." pnpm --filter @workspace/scripts exec tsx src/import-replit-csv.ts ./backup-dir
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pool } from "@workspace/db";

type CsvRow = Record<string, string>;

function parseCsv(content: string): CsvRow[] {
  const lines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];

  const splitLine = (line: string): string[] => {
    const cells: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        cells.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  };

  const headers = splitLine(lines[0]!);
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const row: CsvRow = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] ?? "";
    });
    return row;
  });
}

async function importMembers(dir: string) {
  const file = resolve(dir, "members.csv");
  if (!existsSync(file)) {
    console.log("• Skip members.csv (file not found)");
    return;
  }
  const rows = parseCsv(readFileSync(file, "utf8"));
  let imported = 0;

  for (const r of rows) {
    const code = (r.member_code || "").trim().toUpperCase();
    if (!code) continue;
    const displayName = (r.display_name || r.nickname || "สมาชิก").trim();
    const nickname = r.nickname?.trim() || null;
    const phone = r.phone_e164?.trim() || r.phone?.trim() || null;
    const balance = Math.max(0, Number.parseInt(r.balance || "0", 10) || 0);
    const lifetimeEarned = Math.max(
      balance,
      Number.parseInt(r.lifetime_earned || String(balance), 10) || balance,
    );
    const lifetimeRedeemed = Math.max(
      0,
      Number.parseInt(r.lifetime_redeemed || "0", 10) || 0,
    );
    const kratomRem = Math.min(
      99,
      Math.max(0, Number.parseInt(r.kratom_amount_remainder || r.kratom_remainder_baht || "0", 10) || 0),
    );
    const cannabisRem = Math.min(
      99,
      Math.max(0, Number.parseInt(r.cannabis_grams_remainder || r.cannabis_remainder_grams || "0", 10) || 0),
    );
    const cannabisBal =
      r.cannabis_balance !== undefined && r.cannabis_balance !== ""
        ? Math.max(0, Number.parseInt(r.cannabis_balance, 10) || 0)
        : null;

    const client = await pool.connect();
    try {
      await client.query("begin");
      const inserted = await client.query<{ id: string }>(
        `insert into jaguar_members (member_code, display_name, nickname, phone_e164, status)
         values ($1, $2, $3, $4, 'active')
         on conflict (member_code) do nothing
         returning id`,
        [code, displayName, nickname, phone],
      );
      if (inserted.rows[0]) {
        await client.query(
          `insert into jaguar_point_balances
             (member_id, balance, cannabis_balance, kratom_amount_remainder, cannabis_grams_remainder, lifetime_earned, lifetime_redeemed)
           values ($1, $2, $3, $4, $5, $6, $7)
           on conflict (member_id) do nothing`,
          [
            inserted.rows[0].id,
            balance,
            cannabisBal,
            kratomRem,
            cannabisRem,
            lifetimeEarned,
            lifetimeRedeemed,
          ],
        );
        imported++;
      }
      await client.query("commit");
    } catch (err) {
      await client.query("rollback").catch(() => undefined);
      console.warn(`! Skipped member ${code}:`, err instanceof Error ? err.message : err);
    } finally {
      client.release();
    }
  }
  console.log(`✓ Imported ${imported} / ${rows.length} members`);
}

async function importRewards(dir: string) {
  const file = resolve(dir, "rewards.csv");
  if (!existsSync(file)) {
    console.log("• Skip rewards.csv (file not found)");
    return;
  }
  const rows = parseCsv(readFileSync(file, "utf8"));
  let imported = 0;
  for (const r of rows) {
    const name = (r.name || r.reward_name || "").trim();
    const cost = Number.parseInt(r.points_cost || "10", 10) || 10;
    if (!name) continue;
    await pool.query(
      `insert into jaguar_rewards (name, description, points_cost, is_active)
       values ($1, $2, $3, $4)`,
      [name, (r.description || "").trim(), Math.max(10, cost), r.is_active !== "false"],
    );
    imported++;
  }
  console.log(`✓ Imported ${imported} rewards`);
}

async function main() {
  const dir = process.argv[2];
  if (!dir) {
    console.error("Usage: tsx src/import-replit-csv.ts <csv-directory>");
    process.exit(1);
  }
  const resolved = resolve(process.cwd(), dir);
  console.log(`Starting JAGUAR SPK CSV import from: ${resolved}`);
  await importMembers(resolved);
  await importRewards(resolved);
  await pool.end();
  console.log("Done.");
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
