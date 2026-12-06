export const DEFAULT_ARRAY = [38, 12, 47, 19, 25, 8, 31];

export const MIN_ARRAY_SIZE = 5;
export const MAX_ARRAY_SIZE = 12;
export const CUSTOM_MIN_SIZE = 2;
export const CUSTOM_MAX_SIZE = 14;
export const MIN_VALUE = 1;
export const MAX_VALUE = 99;

export function generateRandomArray(size: number): number[] {
  const clampedSize = Math.max(MIN_ARRAY_SIZE, Math.min(MAX_ARRAY_SIZE, size));
  return Array.from({ length: clampedSize }, () => Math.floor(Math.random() * 90) + 6);
}

export function parseCustomArray(
  raw: string,
): { values: number[] } | { error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { error: 'Enter 2 to 14 integers separated by commas or spaces.' };
  }

  const tokens = trimmed.split(/[\s,]+/).filter(Boolean);
  if (tokens.length < CUSTOM_MIN_SIZE || tokens.length > CUSTOM_MAX_SIZE) {
    return {
      error: `Provide between ${CUSTOM_MIN_SIZE} and ${CUSTOM_MAX_SIZE} numbers (got ${tokens.length}).`,
    };
  }

  const values: number[] = [];
  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      return { error: `"${token}" is not a valid integer.` };
    }
    const parsed = Number.parseInt(token, 10);
    if (parsed < MIN_VALUE || parsed > MAX_VALUE) {
      return {
        error: `Values must be between ${MIN_VALUE} and ${MAX_VALUE} (got ${parsed}).`,
      };
    }
    values.push(parsed);
  }

  return { values };
}
