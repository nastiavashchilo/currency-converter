
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export const errorHandler = (
  err: Error & { status?: number; statusCode?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err.message);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  const status = err.status ?? err.statusCode;

  if (
    typeof status === 'number' &&
    status >= 400 &&
    status < 500
  ) {
    return res.status(status).json({
      error: 'Некорректный запрос',
    });
  }

  return res.status(500).json({
    error: 'Что-то пошло не так',
  });
};
