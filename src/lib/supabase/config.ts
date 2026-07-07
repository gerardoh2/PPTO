/** Proyecto Supabase correcto: PPTO */
export const SUPABASE_PROJECT_ID = "afettxpyejqxoxqzwkxr";

export const SUPABASE_DASHBOARD_SQL_URL = `https://supabase.com/dashboard/project/${SUPABASE_PROJECT_ID}/sql/new`;

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !key) {
    throw new Error(
      "Faltan variables en .env.local. Necesitas NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY del proyecto PPTO.",
    );
  }

  if (!url.includes(SUPABASE_PROJECT_ID)) {
    throw new Error(
      `La URL de Supabase no apunta al proyecto PPTO (${SUPABASE_PROJECT_ID}). Revisa tu archivo .env.local.`,
    );
  }

  return { url, key };
}

export function isMissingTableError(message: string): boolean {
  return message.includes("Could not find the table") || message.includes("schema cache");
}
