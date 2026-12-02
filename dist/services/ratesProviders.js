"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ratesProvider = void 0;
const axios_1 = __importDefault(require("axios"));
class OpenErApiProvider {
    async fetchRates(base, targets) {
        const response = await axios_1.default.get(`https://open.er-api.com/v6/latest/${base}`);
        const allRates = response.data.rates;
        const filtered = {};
        for (const target of targets) {
            if (allRates[target]) {
                filtered[target] = allRates[target];
            }
        }
        return { base, rates: filtered };
    }
}
exports.ratesProvider = new OpenErApiProvider();
