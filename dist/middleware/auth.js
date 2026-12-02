"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const uuid_1 = require("uuid");
const userService_1 = require("../services/userService");
const authMiddleware = async (req, res, next) => {
    let userId = req.cookies.user_id;
    if (userId && !(0, uuid_1.validate)(userId)) {
        userId = null;
    }
    const user = await (0, userService_1.findOrCreateUser)(userId);
    if (!userId) {
        res.cookie('user_id', user.user_id, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 365 * 24 * 60 * 60 * 1000,
        });
    }
    req.user = user;
    next();
};
exports.authMiddleware = authMiddleware;
