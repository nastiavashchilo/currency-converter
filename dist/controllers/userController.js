"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUser = exports.getUser = void 0;
const userRepository_1 = require("../repositories/userRepository");
const validators_1 = require("../utils/validators");
const getUser = (req, res) => {
    const user = req.user;
    res.json(user);
};
exports.getUser = getUser;
const updateUser = async (req, res) => {
    const user = req.user;
    const { base_currency, favorites } = req.body;
    if (base_currency !== undefined && !(0, validators_1.isValidCurrencu)(base_currency)) {
        // проверяем только если поле пришло
        return res.status(400).json({
            error: 'base_currency должен быть сьрокой из 3 заглавных букв. ',
        });
    }
    if (favorites !== undefined && !(0, validators_1.isValidFavorites)(favorites)) {
        return res.status(400).json({
            error: 'favorites должен быть массивом строк из 3 заглавных букв',
        });
    }
    //обновляем толькл то что пришло
    const updateUser = {
        ...user,
        base_currency: base_currency || user.base_currency,
        favorites: favorites || user.favorites,
        updated_at: new Date().toISOString(),
    };
    const savedUser = await (0, userRepository_1.updateUser)(updateUser);
    res.json(savedUser);
};
exports.updateUser = updateUser;
