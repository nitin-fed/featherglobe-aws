// Card numbers are shown and typed as xxxx-xxxx-xxxx-xxxx (up to 16 digits).

export const CARD_DIGITS = 16;
export const CARD_INPUT_MAX_LENGTH = 19; // 16 digits + 3 dashes

// Keep digits only, cap at 16, and group in fours. Used while typing.
export function formatCardInput(value) {
  const digits = String(value ?? "").replace(/\D/g, "").slice(0, CARD_DIGITS);
  return digits.match(/.{1,4}/g)?.join("-") ?? "";
}

// Display helper for the table: "-" when empty.
export function formatCardNumber(value) {
  if (!value) return "-";
  return formatCardInput(value) || "-";
}
