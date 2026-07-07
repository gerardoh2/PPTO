import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SUPABASE_DASHBOARD_SQL_URL } from "@/lib/supabase/config";

export default function SetupPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Configura la base de datos PPTO</CardTitle>
          <CardDescription>
            Tu .env.local ya apunta al proyecto correcto. Solo falta crear las tablas en Supabase.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Abre el SQL Editor del proyecto{" "}
              <strong>PPTO</strong> en Supabase.
            </li>
            <li>
              Copia y ejecuta todo el contenido de{" "}
              <code className="rounded bg-muted px-1 py-0.5">
                supabase/migrations/001_initial_schema.sql
              </code>
              .
            </li>
            <li>
              Verifica con{" "}
              <code className="rounded bg-muted px-1 py-0.5">npm run db:check</code>.
            </li>
            <li>
              Reinicia el servidor con{" "}
              <code className="rounded bg-muted px-1 py-0.5">npm run dev</code>.
            </li>
          </ol>

          <div className="flex flex-wrap gap-2">
            <Button render={<a href={SUPABASE_DASHBOARD_SQL_URL} target="_blank" rel="noreferrer" />}>
              Abrir SQL Editor (PPTO)
            </Button>
            <Link href="/">
              <Button variant="outline">Volver al inicio</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
