"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiggyBank, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Presupuesto", icon: PiggyBank },
  { href: "/gastos", label: "Gastos", icon: Receipt },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <PiggyBank className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none">Mi Presupuesto</p>
            <p className="text-xs text-muted-foreground">Finanzas personales</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-lg bg-muted p-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
