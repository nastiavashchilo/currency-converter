"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findOrCreateUser = void 0;
const uuid_1 = require("uuid");
const userRepository_1 = require("../repositories/userRepository");
const findOrCreateUser = async (userId) => {
    if (!userId) {
        const newUserId = (0, uuid_1.v4)();
        const now = new Date().toISOString();
        const newUser = {
            user_id: newUserId,
            base_currency: 'USD',
            favorites: [],
            created_at: now,
            updated_at: now,
        };
        return await (0, userRepository_1.createUser)(newUser);
    }
    const user = await (0, userRepository_1.getUserById)(userId);
    if (user) {
        return user;
    }
    const now = new Date().toISOString();
    const newUser = {
        user_id: userId,
        base_currency: 'USD',
        favorites: [],
        created_at: now,
        updated_at: now,
    };
    return await (0, userRepository_1.createUser)(newUser);
};
exports.findOrCreateUser = findOrCreateUser;
