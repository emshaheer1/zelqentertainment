const TIMEZONE_ALIASES: Record<string, string> = {
  UTC: "UTC",
  GMT: "UTC",
  CST: "America/Chicago",
  CDT: "America/Chicago",
  EST: "America/New_York",
  EDT: "America/New_York",
  PST: "America/Los_Angeles",
  PDT: "America/Los_Angeles",
  MST: "America/Denver",
  MDT: "America/Denver",
  AKST: "America/Anchorage",
  AKDT: "America/Anchorage",
  HST: "Pacific/Honolulu",
  PKT: "Asia/Karachi",
  IST: "Asia/Kolkata",
  GST: "Asia/Dubai",
  BST: "Europe/London",
  CET: "Europe/Paris",
  CEST: "Europe/Paris",
  JST: "Asia/Tokyo",
  AEST: "Australia/Sydney",
  AEDT: "Australia/Sydney",
};

const NAIVE_DATETIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/;

export function resolveTimeZone(value?: string | null) {
  const raw = value?.trim();
  if (!raw) return "UTC";
  const alias = TIMEZONE_ALIASES[raw.toUpperCase()];
  if (alias) return alias;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: raw }).format(new Date());
    return raw;
  } catch {
    return "UTC";
  }
}

export function isNaiveDateTime(value: string) {
  return NAIVE_DATETIME.test(value);
}

function partValue(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
) {
  return parts.find((part) => part.type === type)?.value ?? "";
}

function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const hour = partValue(parts, "hour") === "24" ? "00" : partValue(parts, "hour");
  return {
    year: partValue(parts, "year"),
    month: partValue(parts, "month"),
    day: partValue(parts, "day"),
    hour,
    minute: partValue(parts, "minute"),
  };
}

export function utcToZonedInputValue(
  value: string | Date | null | undefined,
  timeZone?: string | null,
) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = zonedParts(date, resolveTimeZone(timeZone));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function zonedInputValueToUtcIso(
  value: string,
  timeZone?: string | null,
) {
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/,
  );
  if (!match) return null;

  const zone = resolveTimeZone(timeZone);
  const wallAsUtc = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
  );

  let utc = wallAsUtc;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const shown = utcToZonedInputValue(new Date(utc), zone);
    const shownMatch = shown.match(
      /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/,
    );
    if (!shownMatch) break;
    const shownAsUtc = Date.UTC(
      Number(shownMatch[1]),
      Number(shownMatch[2]) - 1,
      Number(shownMatch[3]),
      Number(shownMatch[4]),
      Number(shownMatch[5]),
    );
    const diff = wallAsUtc - shownAsUtc;
    if (diff === 0) break;
    utc += diff;
  }

  return new Date(utc).toISOString();
}

export function normalizeStoredEventTime(
  value: string | null | undefined,
  timeZone?: string | null,
) {
  if (!value) return value ?? null;
  if (isNaiveDateTime(value)) {
    return zonedInputValueToUtcIso(value, timeZone);
  }
  return value;
}

export function formatEventDate(value: string | null, timeZone?: string | null) {
  if (!value) {
    return {
      dateLabel: "Date to be announced",
      startTime: "Time TBA",
      timezone: timeZone || "UTC",
    };
  }

  const date = new Date(value);
  const zone = resolveTimeZone(timeZone);
  const label = timeZone?.trim() || "UTC";

  try {
    return {
      dateLabel: new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: zone,
      }).format(date),
      startTime: new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: zone,
      }).format(date),
      timezone: label,
    };
  } catch {
    return {
      dateLabel: date.toISOString().slice(0, 10),
      startTime: date.toISOString().slice(11, 16),
      timezone: label,
    };
  }
}

export function formatNewsDate(value: string | null) {
  if (!value) {
    return "Latest";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
