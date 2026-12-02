"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSupportedCurrencies = exports.getAllCurrencies = void 0;
const axios_1 = __importDefault(require("axios"));
const getAllCurrencies = () => {
    return ['USD', 'EUR', 'GBP', 'JPY', 'CAD'];
};
exports.getAllCurrencies = getAllCurrencies;
const getSupportedCurrencies = async () => {
    const response = await axios_1.default.get('https://open.er-api.com/v6/latest/USD');
    const rates = response.data.rates;
    return Object.keys(rates);
};
exports.getSupportedCurrencies = getSupportedCurrencies;
