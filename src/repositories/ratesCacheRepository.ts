
import { pool } from '../lib/db';

export const getCacheRate = async (base: string, target: string) => {
  const result = await pool.query(
    'SELECT * FROM rates_cache WHERE base = $1 AND target = $2 LIMIT 1',
    [base, target]
  );

  return result.rows[0] ?? null;
};

export const saveCachedRate = async (
  base: string,
  target: string,
  rate: number
) => {
  await pool.query(
    `INSERT INTO rates_cache (base, target, rate, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (base, target)
     DO UPDATE SET
       rate = EXCLUDED.rate,
       updated_at = EXCLUDED.updated_at`,
    [base, target, rate]
  );
};
