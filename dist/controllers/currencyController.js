"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrencies = void 0;
const currencyServiece_1 = require("../services/currencyServiece");
const getCurrencies = (req, res) => {
    res.json((0, currencyServiece_1.getAllCurrencies)());
};
exports.getCurrencies = getCurrencies;
