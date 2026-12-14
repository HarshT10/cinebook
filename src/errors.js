// User-facing mistakes. Anything else is a bug and should crash.
export class LedgerError extends Error {
  constructor(message) {
    super(message);
    this.name = 'LedgerError';
  }
}
