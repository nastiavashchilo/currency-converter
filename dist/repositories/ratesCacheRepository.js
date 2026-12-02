"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveCachedRate = exports.getCacheRate = void 0;
const db_1 = require("../lib/db");
const getCacheRate = async (base, target) => {
    const result = await db_1.pool.query('SELECT * FROM rates_cache WHERE base = $1 AND target = $2 LIMIT 1', [base, target]);
    return result.rows[0] ?? null;
};
exports.getCacheRate = getCacheRate;
const saveCachedRate = async (base, target, rate) => {
    await db_1.pool.query(`INSERT INTO rates_cache (base, target, rate, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (base, target)
     DO UPDATE SET
       rate = EXCLUDED.rate,
       updated_at = EXCLUDED.updated_at`, [base, target, rate]);
};
exports.saveCachedRate = saveCachedRate;
