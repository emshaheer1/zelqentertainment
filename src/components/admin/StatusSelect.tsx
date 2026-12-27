"use client";

import { ThemeSelect } from "@/components/ui/ThemeSelect";

function statusLabel(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function StatusSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  const choices = options.includes(value) || !value ? options : [value, ...options];

  return (
    <ThemeSelect
      label="Status"
      size="admin"
      value={value}
      onChange={onChange}
      options={choices.map((status) => ({
        value: status,
        label: statusLabel(status),
      }))}
    />
  );
}
