"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidFavorites = exports.isValidCurrencu = void 0;
const isValidCurrencu = (currency) => {
    return typeof currency === 'string' && /^[A-Z]{3}$/.test(currency); // строка из стринг и 3 заглавных букв
};
exports.isValidCurrencu = isValidCurrencu;
const isValidFavorites = (favorites) => {
    if (!Array.isArray(favorites))
        // проверяем на массив строк
        return false;
    return favorites.every((item) => (0, exports.isValidCurrencu)(item)); // каждый элемент проходит проверку
};
exports.isValidFavorites = isValidFavorites;
