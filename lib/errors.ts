export type ErrorCode = 'INVALID' | 'NOT_FOUND' | 'CONFLICT' | 'TOO_LATE' | 'EXPIRED';

// HTTP status per code lives here so routes stay thin.
export const STATUS: Record<ErrorCode, number> = {
  INVALID: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_LATE: 422,
  EXPIRED: 410, // a seat hold that has run out (or never existed): "Gone"
};

// User-facing mistakes. Anything that is not a BookingError is a bug and should crash.
export class BookingError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'BookingError';
  }
  get status(): number {
    return STATUS[this.code];
  }
}
