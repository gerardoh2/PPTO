import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const PROJECT_ID = "afettxpyejqxoxqzwkxr";
const envPath = resolve(process.cwd(), ".env.local");

function loadEnv() {
  const content = readFileSync(envPath, "utf8");
  const env = {};

  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    env[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim();
  }

  return env;
}

async function checkTable(url, key, table) {
  const response = await fetch(`${url}/rest/v1/${table}?select=id&limit=1`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  });

  if (response.ok) {
    return { table, ok: true };
  }

  const body = await response.text();
  return { table, ok: false, status: response.status, body };
}

async function main() {
  let env;

  try {
    env = loadEnv();
  } catch {
    console.error("No se encontró .env.local");
    process.exit(1);
  }

  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  console.log("Validando configuración Supabase...\n");

  if (!url || !key) {
    console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    process.exit(1);
  }

  if (!url.includes(PROJECT_ID)) {
    console.error(`La URL no apunta al proyecto PPTO (${PROJECT_ID}).`);
    console.error(`URL actual: ${url}`);
    process.exit(1);
  }

  console.log(`Proyecto: PPTO (${PROJECT_ID})`);
  console.log(`URL: ${url}\n`);

  const tables = [
    "categories",
    "monthly_incomes",
    "budget_allocations",
    "transactions",
  ];

  const results = await Promise.all(tables.map((table) => checkTable(url, key, table)));

  for (const result of results) {
    if (result.ok) {
      console.log(`OK  ${result.table}`);
    } else {
      console.log(`ERR ${result.table} (${result.status})`);
    }
  }

  const missing = results.filter((result) => !result.ok);

  if (missing.length > 0) {
    console.log("\nFaltan tablas en Supabase.");
    console.log("Abre el SQL Editor de PPTO:");
    console.log(`https://supabase.com/dashboard/project/${PROJECT_ID}/sql/new`);
    console.log("Ejecuta: supabase/migrations/001_initial_schema.sql");
    process.exit(1);
  }

  console.log("\nSupabase PPTO configurado correctamente.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
