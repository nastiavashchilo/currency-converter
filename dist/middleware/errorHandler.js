"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const AppError_1 = require("../utils/AppError");
const errorHandler = (err, req, res, _next) => {
    console.error('Ошибка: ', err.message);
    if (err instanceof AppError_1.AppError) {
        return res.status(err.statusCode).json({
            error: err.message,
        });
    }
    res.status(500).json({ error: 'Что-то пошло не так' });
};
exports.errorHandler = errorHandler;
