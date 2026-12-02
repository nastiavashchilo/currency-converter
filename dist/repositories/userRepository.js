"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUser = exports.getUserById = exports.createUser = void 0;
const db_1 = require("../lib/db");
const createUser = async (user) => {
    const result = await db_1.pool.query(`INSERT INTO users (
      user_id,
      base_currency,
      favorites,
      created_at,
      updated_at
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *`, [
        user.user_id,
        user.base_currency,
        user.favorites,
        user.created_at,
        user.updated_at,
    ]);
    return result.rows[0];
};
exports.createUser = createUser;
const getUserById = async (userId) => {
    const result = await db_1.pool.query('SELECT * FROM users WHERE user_id = $1 LIMIT 1', [userId]);
    return result.rows[0] ?? null;
};
exports.getUserById = getUserById;
const updateUser = async (user) => {
    const result = await db_1.pool.query(`UPDATE users
    SET
      base_currency = $1,
      favorites = $2,
      updated_at = $3
    WHERE user_id = $4
    RETURNING *`, [
        user.base_currency,
        user.favorites,
        user.updated_at,
        user.user_id,
    ]);
    if (result.rows.length === 0) {
        throw new Error('Пользователь не найден');
    }
    return result.rows[0];
};
exports.updateUser = updateUser;
