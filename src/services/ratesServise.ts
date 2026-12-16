
import axios from 'axios';
import {
  getCacheRate,
  saveCachedRate,
} from '../repositories/ratesCacheRepository';
import { AppError } from '../utils/AppError';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export const fetchRates = async (base: string, targets: string[]) => {
  const rates: Record<string, number> = {};
  const missingTargets: string[] = [];

  // Сначала проверяем курсы в базе данных
  for (const target of targets) {
    const cached = await getCacheRate(base, target);

    if (cached) {
      const age =
        Date.now() - new Date(cached.updated_at).getTime();

      if (age < CACHE_TTL_MS) {
        rates[target] = Number(cached.rate);
        continue;
      }
    }

    missingTargets.push(target);
  }

  // Если все курсы найдены в кэше, возвращаем результат
  if (missingTargets.length === 0) {
    return { base, rates };
  }

  // Получаем недостающие курсы одним запросом
  try {
    const response = await axios.get(
      `https://open.er-api.com/v6/latest/${base}`
    );

    const allRates = response.data.rates;

    if (
      response.data.result !== 'success' ||
      !allRates
    ) {
      throw new Error('Некорректный ответ API');
    }

    for (const target of missingTargets) {
      const rate = allRates[target];

      if (typeof rate !== 'number') {
        throw new AppError(
          `Курс ${target} не найден`,
          404
        );
      }

      rates[target] = rate;

      await saveCachedRate(base, target, rate);
    }
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error('Ошибка внешнего API:', error);

    throw new AppError('Сторонний API недоступен', 503);
  }

  return { base, rates };
};
