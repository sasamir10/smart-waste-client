// Match the existing profile API's trimmed, non-empty, 32-character limit.
export function normalizeCustomerPhone(value: string): string | null {
  const phone = value.trim();
  return phone.length > 0 && phone.length <= 32 ? phone : null;
}
