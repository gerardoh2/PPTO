"use client";

import { useRef, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { createCategory } from "@/actions/budget";
import type { CategoryType } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CreateCategoryFormProps {
  type: CategoryType;
  label?: string;
}

export function CreateCategoryForm({
  type,
  label = "Nueva categoría",
}: CreateCategoryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setMessage(null);
    formData.set("type", type);

    startTransition(async () => {
      const result = await createCategory(formData);
      if (result.error) {
        setMessage(result.error);
        return;
      }

      formRef.current?.reset();
      setMessage("Categoría creada.");
    });
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="grid gap-3 rounded-lg border border-dashed p-4 sm:grid-cols-[1fr_auto]"
    >
      <div className="space-y-2">
        <Label htmlFor={`new-category-${type}`}>{label}</Label>
        <Input
          id={`new-category-${type}`}
          name="name"
          placeholder={type === "expense" ? "Ej. Mascotas, Salud..." : "Ej. Freelance, Bonos..."}
          required
          disabled={isPending}
        />
      </div>
      <div className="flex flex-col justify-end gap-2">
        <Button type="submit" variant="outline" disabled={isPending}>
          <Plus className="size-4" />
          Agregar categoría
        </Button>
        {message ? (
          <p
            className={`text-xs ${message.includes("creada") ? "text-green-600" : "text-destructive"}`}
          >
            {message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
