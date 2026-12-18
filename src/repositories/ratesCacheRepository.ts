
import { pool } from '../lib/db';

// Получение одного курса из кэша
export const getCacheRate = async (base: string, target: string) => {
  const result = await pool.query(
    'SELECT * FROM rates_cache WHERE base = $1 AND target = $2 LIMIT 1',
    [base, target]
  );

  return result.rows[0] ?? null;
};

// Сохранение одного курса в кэш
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

// Пакетное получение курсов из кэша
export const getCachedRates = async (
  base: string,
  targets: string[]
) => {
  if (targets.length === 0) {
    return [];
  }

  const result = await pool.query(
    `SELECT * FROM rates_cache
     WHERE base = $1 AND target = ANY($2::text[])`,
    [base, targets]
  );

  return result.rows;
};

// Пакетное сохранение курсов в кэш
export const saveCachedRates = async (
  base: string,
  rates: Record<string, number>
) => {
  const targets = Object.keys(rates);
  const values = Object.values(rates);

  if (targets.length === 0) {
    return;
  }

  await pool.query(
    `INSERT INTO rates_cache (base, target, rate, updated_at)
     SELECT $1, data.target, data.rate, NOW()
     FROM unnest($2::text[], $3::numeric[]) AS data(target, rate)
     ON CONFLICT (base, target)
     DO UPDATE SET
       rate = EXCLUDED.rate,
       updated_at = EXCLUDED.updated_at`,
    [base, targets, values]
  );
};
