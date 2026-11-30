import { ApiError } from './errors.js';
import { pool } from './database.js';

export async function enforceRateLimit(
  accountId: string,
  operation: string,
  maximum: number,
  windowSeconds = 60,
): Promise<void> {
  const windowStart = Math.floor(Date.now() / 1000 / windowSeconds);
  const result = await pool.query<{ request_count: number }>(
    `INSERT INTO api_rate_limits (user_id, operation, window_start, request_count)
     VALUES ($1::uuid, $2, $3, 1)
     ON CONFLICT (user_id, operation) DO UPDATE SET
       window_start = EXCLUDED.window_start,
       request_count = CASE
         WHEN api_rate_limits.window_start = EXCLUDED.window_start THEN api_rate_limits.request_count + 1
         ELSE 1
       END,
       updated_at = now()
     WHERE api_rate_limits.window_start <> EXCLUDED.window_start
        OR api_rate_limits.request_count < $4
     RETURNING request_count`,
    [accountId, operation, windowStart, maximum],
  );
  if (result.rowCount !== 1) throw new ApiError('resource-exhausted', 'Too many requests. Try again shortly.');
}
