"use client";

import { ThemeSelect, type ThemeSelectOption } from "@/components/ui/ThemeSelect";

type FilterSelectProps = {
  name: string;
  label: string;
  value?: string;
  options: ThemeSelectOption[];
  placeholder?: string;
};

export function FilterSelect({
  name,
  label,
  value = "",
  options,
  placeholder,
}: FilterSelectProps) {
  return (
    <ThemeSelect
      name={name}
      label={label}
      value={value}
      options={options}
      placeholder={placeholder}
      size="public"
    />
  );
}
