export function formatPrice(cents: number, symbol = '£'): string {
  const amount = cents / 100;
  const hasFraction = Math.round(amount * 100) % 100 !== 0;
  return `${symbol}${amount.toFixed(hasFraction ? 2 : 0)}`;
}

/** '£28.00' or '28' -> 2800 */
export function parsePriceToCents(input: string | number): number {
  if (typeof input === 'number') return Math.round(input * 100);
  const cleaned = input.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  return Math.round(Number.parseFloat(cleaned) * 100);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** Six-character, unambiguous booking reference such as 'AB-7K4Q9M'. */
export function generateReference(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `AB-${out}`;
}

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}
