"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchRates = void 0;
const axios_1 = __importDefault(require("axios"));
const ratesCacheRepository_1 = require("../repositories/ratesCacheRepository");
const AppError_1 = require("../utils/AppError");
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const fetchRates = async (base, targets) => {
    const rates = {};
    const missingTargets = [];
    // Сначала проверяем курсы в базе данных
    for (const target of targets) {
        const cached = await (0, ratesCacheRepository_1.getCacheRate)(base, target);
        if (cached) {
            const age = Date.now() - new Date(cached.updated_at).getTime();
            if (age < CACHE_TTL_MS) {
                rates[target] = Number(cached.rate);
                continue;
            }
        }
        missingTargets.push(target);
    }
    // Если все курсы найдены в кэше, возвращаем результат
    if (missingTargets.length === 0) {
        return { base, rates };
    }
    // Получаем недостающие курсы одним запросом
    try {
        const response = await axios_1.default.get(`https://open.er-api.com/v6/latest/${base}`);
        const allRates = response.data.rates;
        if (response.data.result !== 'success' ||
            !allRates) {
            throw new Error('Некорректный ответ API');
        }
        for (const target of missingTargets) {
            const rate = allRates[target];
            if (typeof rate !== 'number') {
                throw new AppError_1.AppError(`Курс ${target} не найден`, 404);
            }
            rates[target] = rate;
            await (0, ratesCacheRepository_1.saveCachedRate)(base, target, rate);
        }
    }
    catch (error) {
        if (error instanceof AppError_1.AppError) {
            throw error;
        }
        console.error('Ошибка внешнего API:', error);
        throw new AppError_1.AppError('Сторонний API недоступен', 503);
    }
    return { base, rates };
};
exports.fetchRates = fetchRates;
