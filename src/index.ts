import dotenv from 'dotenv';
dotenv.config();

import express, { Application, Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import cookieParser from 'cookie-parser';

import { swaggerSpec } from './swagger';
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';

import currencyRoutes from './routes/currencyRoutes';
import userRoutes from './routes/userRoutes';
import ratesRoutes from './routes/ratesRoutes';

const app: Application = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(cookieParser());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api', authMiddleware, userRoutes);
app.use('/api', authMiddleware, ratesRoutes);
app.use('/api', currencyRoutes);

app.get('/', (_req: Request, res: Response) => {
  res.send('Hello from Currency Converter!');
});

// Обработка неизвестных маршрутов
app.use((_req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
  });
});

// Обработка ошибок
app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});