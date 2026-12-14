import { LedgerError } from './errors.js';

// Parse "12.5" -> 1250. Done with a regex on the string, never parseFloat,
// so 19.99 can't become 1998.9999.
export function parseAmount(text) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(text).trim());
  if (!match) {
    throw new LedgerError(`Invalid amount "${text}": use a positive number with at most 2 decimals`);
  }
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  if (cents <= 0) throw new LedgerError('Amount must be greater than zero');
  return cents;
}

export function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}
