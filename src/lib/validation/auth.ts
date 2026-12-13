export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function getString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function isValidEmail(email: string): boolean {
  // Conservative, practical check (server-side validation is the real gate).
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateName(name: string): string | null {
  if (!name) return "Please enter your name.";
  if (name.length < 2) return "Name is too short.";
  if (name.length > 80) return "Name is too long.";
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email) return "Please enter your email address.";
  if (!isValidEmail(email)) return "Please enter a valid email address.";
  if (email.length > 254) return "Email address is too long.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Please enter your password.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password is too long.";
  return null;
}

export function safeAuthMessage(
  code: string | undefined,
  fallback: string,
): string {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
    case "user_already_exists":
      return "An account with this email could not be created. Try signing in instead.";
    case "EMAIL_NOT_VERIFIED":
    case "email_not_verified":
      return "Please verify your email address before signing in. Check your inbox for the verification message.";
    case "TOO_MANY_REQUESTS":
    case "rate_limited":
      return "Too many attempts. Please wait a moment and try again.";
    case "NETWORK_ERROR":
    case "NETWORK_DNS":
    case "NETWORK_REFUSED":
    case "NETWORK_TIMEOUT":
    case "NETWORK_TLS":
    case "NETWORK_RESET":
    case "NETWORK_ABORT":
    case "INTERNAL_ERROR":
      return "We couldn't reach the authentication service. Please try again.";
    default:
      return fallback;
  }
}
