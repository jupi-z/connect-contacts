import { createHash } from 'node:crypto';

export function reportIdFor(accountId: string, idempotencyKey: string): string {
  return createHash('sha256').update(`${accountId}:${idempotencyKey}`).digest('hex');
}
