"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, format, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { parseMonthParam, toMonthKey } from "@/lib/dates";

export function MonthPicker() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentMonth = parseMonthParam(searchParams.get("month"));

  function navigateMonth(direction: "prev" | "next") {
    const nextMonth =
      direction === "prev" ? subMonths(currentMonth, 1) : addMonths(currentMonth, 1);
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", toMonthKey(nextMonth));
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={() => navigateMonth("prev")}
        aria-label="Mes anterior"
      >
        <ChevronLeft className="size-4" />
      </Button>
      <div className="min-w-36 text-center text-sm font-medium capitalize">
        {format(currentMonth, "MMMM yyyy", { locale: es })}
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={() => navigateMonth("next")}
        aria-label="Mes siguiente"
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
