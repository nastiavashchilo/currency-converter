"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRates = void 0;
const ratesServise_1 = require("../services/ratesServise");
const memoryCache_1 = require("../lib/memoryCache");
const AppError_1 = require("../utils/AppError");
const MEMORY_TTL_MS = 5 * 60 * 1000;
// Проверка формата кода валюты
const isValidCurrency = (value) => {
    return /^[A-Z]{3}$/.test(value);
};
// Проверка и нормализация одного кода валюты
const parseCurrency = (value) => {
    if (typeof value !== 'string') {
        return null;
    }
    const currency = value.trim().toUpperCase();
    return isValidCurrency(currency) ? currency : null;
};
const getRates = async (req, res) => {
    const user = req.user;
    const { base, targets } = req.query;
    // Проверяем базовую валюту
    const parsedBase = parseCurrency(base);
    const finalBase = base !== undefined
        ? parsedBase
        : (parseCurrency(user.base_currency) ?? 'USD');
    if (!finalBase) {
        throw new AppError_1.AppError('Некорректный код базовой валюты', 400);
    }
    // Проверяем целевые валюты
    let finalTargets;
    if (targets !== undefined) {
        if (typeof targets !== 'string') {
            throw new AppError_1.AppError('targets должен содержать коды валют через запятую', 400);
        }
        finalTargets = targets
            .split(',')
            .map((value) => value.trim().toUpperCase())
            .filter(Boolean);
        if (!finalTargets.every(isValidCurrency)) {
            throw new AppError_1.AppError('Некорректные коды валют в targets', 400);
        }
    }
    else if (user.favorites.length > 0) {
        finalTargets = user.favorites.map((value) => value.trim().toUpperCase());
        if (!finalTargets.every(isValidCurrency)) {
            throw new AppError_1.AppError('Некорректные коды валют в избранном', 400);
        }
    }
    else {
        finalTargets = [];
    }
    // Если целевые валюты не указаны, возвращаем пустой список курсов
    if (finalTargets.length === 0) {
        return res.json({
            base: finalBase,
            rates: {},
        });
    }
    // Формируем ключ кэша
    const cacheKey = `${finalBase}:${[...finalTargets].sort().join(',')}`;
    const cached = memoryCache_1.memoryCache.get(cacheKey);
    if (cached) {
        console.log('Из кэша в памяти');
        return res.json(cached);
    }
    // Получаем курсы валют
    console.log('Из БД или API');
    const result = await (0, ratesServise_1.fetchRates)(finalBase, finalTargets);
    // Сохраняем результат в кэш на 5 минут
    memoryCache_1.memoryCache.set(cacheKey, result, MEMORY_TTL_MS);
    return res.json(result);
};
exports.getRates = getRates;
