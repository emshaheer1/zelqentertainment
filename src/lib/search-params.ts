export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function parseWhen(value?: string) {
  if (value === "upcoming" || value === "past" || value === "featured") {
    return value;
  }
  return undefined;
}
