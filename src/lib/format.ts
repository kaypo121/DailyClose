const ACCRA_TIME_ZONE = "Africa/Accra";

export function formatGhs(amount: number): string {
  const value = new Intl.NumberFormat("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  const sign = amount < 0 ? "-" : "";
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

