export function normalizeBusinessName(value: string): string {
  // Trim leading/trailing whitespace and collapse internal runs to one space.
  return value.trim().replace(/\s+/g, " ");
}

export function validateBusinessName(name: string): string | null {
  if (!name) return "Please enter your business name.";
  if (name.length < 2) return "Business name is too short.";
  if (name.length > 120) return "Business name is too long.";
  return null;
}
