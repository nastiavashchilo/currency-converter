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
    const filtered = {};
    for (const target of targets) {
        const cached = await (0, ratesCacheRepository_1.getCacheRate)(base, target);
        if (cached) {
            const age = Date.now() - new Date(cached.updated_at).getTime();
            if (age < CACHE_TTL_MS) {
                filtered[target] = cached.rate;
                continue;
            }
        }
        try {
            const response = await axios_1.default.get(`https://open.er-api.com/v6/latest/${base}`);
            const allRates = response.data.rates;
            if (allRates[target]) {
                filtered[target] = allRates[target];
                await (0, ratesCacheRepository_1.saveCachedRate)(base, target, allRates[target]);
            }
        }
        catch (_error) {
            throw new AppError_1.AppError('Сторонний API недоступен', 503);
        }
    }
    return { base, rates: filtered };
};
exports.fetchRates = fetchRates;
