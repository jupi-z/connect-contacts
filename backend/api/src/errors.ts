export type ErrorCode =
  | 'invalid-argument'
  | 'unauthenticated'
  | 'permission-denied'
  | 'not-found'
  | 'already-exists'
  | 'failed-precondition'
  | 'resource-exhausted'
  | 'unavailable'
  | 'internal';

const statusByCode: Record<ErrorCode, number> = {
  'invalid-argument': 400,
  unauthenticated: 401,
  'permission-denied': 403,
  'not-found': 404,
  'already-exists': 409,
  'failed-precondition': 412,
  'resource-exhausted': 429,
  unavailable: 503,
  internal: 500,
};

export class ApiError extends Error {
  readonly statusCode: number;

  constructor(readonly code: ErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusByCode[code];
  }
}

export function errorPayload(error: unknown): { statusCode: number; body: { error: { code: string; message: string } } } {
  if (error instanceof ApiError) {
    return { statusCode: error.statusCode, body: { error: { code: error.code, message: error.message } } };
  }
  return {
    statusCode: 500,
    body: { error: { code: 'internal', message: 'The request could not be completed. Try again later.' } },
  };
}
