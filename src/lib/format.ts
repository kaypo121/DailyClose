const ACCRA_TIME_ZONE = "Africa/Accra";

/**
 * Format a monetary value as Ghana cedis.
 *
 * Accepts Postgres `numeric` strings (e.g. "12.50"), numbers, and
 * null/undefined. Negative values keep their sign; zero formats normally.
 * Null/undefined/empty/invalid values render as an em dash.
 */
export function formatGhs(
  amount: number | string | null | undefined,
): string {
  if (amount === null || amount === undefined || amount === "") return "—";

  const numeric = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(numeric)) return "—";

  const value = new Intl.NumberFormat("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(numeric));

  const sign = numeric < 0 ? "-" : "";
  return `${sign}GH₵ ${value}`;
}

export function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: ACCRA_TIME_ZONE,
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GH", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: ACCRA_TIME_ZONE,
  }).format(date);
}

export const businessTimeZone = "Africa/Accra";
