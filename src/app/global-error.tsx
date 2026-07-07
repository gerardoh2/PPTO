"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const missingEnv = error.message.includes("variables");
  const wrongProject = error.message.includes("no apunta al proyecto PPTO");
  const missingTables =
    error.message.includes("Faltan tablas") ||
    error.message.includes("Could not find the table");

  return (
    <html lang="es">
      <body className="min-h-screen bg-muted/30 p-6">
        <main className="mx-auto flex min-h-[80vh] max-w-2xl items-center">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>
                {missingEnv
                  ? "Falta configurar .env.local"
                  : wrongProject
                    ? "Proyecto Supabase incorrecto"
                    : missingTables
                      ? "Faltan tablas en Supabase PPTO"
                      : "Algo salió mal"}
              </CardTitle>
              <CardDescription>
                {missingTables
                  ? "La app está conectada al proyecto PPTO, pero aún no existen las tablas."
                  : "Revisa la configuración e inténtalo de nuevo."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
                {error.message}
              </p>
              <div className="flex flex-wrap gap-2">
                {missingTables ? (
                  <Link href="/setup">
                    <Button>Ver instrucciones de setup</Button>
                  </Link>
                ) : null}
                <Button variant="outline" onClick={reset}>
                  Reintentar
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </body>
    </html>
  );
}
