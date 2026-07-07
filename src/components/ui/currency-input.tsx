"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatCurrencyInput, parseColombianAmount } from "@/lib/format";

interface CurrencyInputProps {
  name: string;
  id?: string;
  defaultValue?: number;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CurrencyInput({
  name,
  id,
  defaultValue = 0,
  placeholder = "$ 0",
  required,
  disabled,
  className,
}: CurrencyInputProps) {
  const initialRaw = defaultValue > 0 ? String(defaultValue) : "";
  const [display, setDisplay] = useState(
    defaultValue > 0 ? formatCurrencyInput(defaultValue) : "",
  );
  const [rawValue, setRawValue] = useState(initialRaw);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { value } = event.target;
    const digitsOnly = value.replace(/\D/g, "");

    if (!digitsOnly) {
      setDisplay("");
      setRawValue("");
      return;
    }

    const parsed = parseColombianAmount(digitsOnly);
    if (parsed === null) return;

    setRawValue(String(parsed));
    setDisplay(formatCurrencyInput(parsed));
  }

  function handleBlur() {
    if (!rawValue) {
      setDisplay("");
      return;
    }

    const parsed = parseColombianAmount(rawValue);
    if (parsed !== null) {
      setDisplay(formatCurrencyInput(parsed));
    }
  }

  return (
    <>
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={display}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={cn(className)}
        disabled={disabled}
      />
      <input type="hidden" name={name} value={rawValue} required={required} />
    </>
  );
}
