import type { Metadata } from "next";
import { Suspense } from "react";
import { AppNav } from "@/components/layout/app-nav";
import { Lato } from "next/font/google";
import "./globals.css";

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
});

export const metadata: Metadata = {
  title: "Mi Presupuesto",
  description: "Gestión de presupuesto y gastos personales",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${lato.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-muted/30">
        <AppNav />
        <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8">Cargando...</div>}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
