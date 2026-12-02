"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("./swagger");
const express_1 = __importDefault(require("express"));
const errorHandler_1 = require("./middleware/errorHandler");
const currencyRoutes_1 = __importDefault(require("./routes/currencyRoutes"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const auth_1 = require("./middleware/auth");
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const ratesRoutes_1 = __importDefault(require("./routes/ratesRoutes"));
const app = (0, express_1.default)();
const PORT = 3000;
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec));
app.use(auth_1.authMiddleware);
app.use('/api', currencyRoutes_1.default);
app.use('/api', userRoutes_1.default);
app.use('/api', ratesRoutes_1.default);
app.get('/', (req, res) => {
    res.send('Hello from Currency Converter!');
});
app.use((_req, res) => {
    res.status(404).json({
        error: 'Маршрут не найден',
    });
});
app.use(errorHandler_1.errorHandler);
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
