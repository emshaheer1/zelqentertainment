"use client";

import { ThemeSelect, type ThemeSelectOption } from "@/components/ui/ThemeSelect";

type FilterSelectProps = {
  name: string;
  label: string;
  value?: string;
  options: ThemeSelectOption[];
};

export function FilterSelect({
  name,
  label,
  value = "",
  options,
}: FilterSelectProps) {
  return (
    <ThemeSelect
      name={name}
      label={label}
      value={value}
      options={options}
      size="public"
    />
  );
}
