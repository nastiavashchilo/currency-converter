
import axios from 'axios';
import {
  getCachedRates,
  saveCachedRates,
} from '../repositories/ratesCacheRepository';
import { memoryCache } from '../lib/memoryCache';
import { AppError } from '../utils/AppError';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const NEGATIVE_CACHE_TTL_MS = 5 * 60 * 1000;

const getNegativeCacheKey = (base: string, target?: string) => {
  return target
    ? `rates:negative:${base}:${target}`
    : `rates:negative:${base}`;
};

export const fetchRates = async (base: string, targets: string[]) => {
  const uniqueTargets = [...new Set(targets)];

  // Проверяем отрицательный кэш базовой валюты
  const negativeBase = memoryCache.get(getNegativeCacheKey(base));

  if (negativeBase) {
    throw new AppError('Неизвестная базовая валюта', 404);
  }

  // Проверяем отрицательный кэш целевых валют
  for (const target of uniqueTargets) {
    const negativeTarget = memoryCache.get(
      getNegativeCacheKey(base, target)
    );

    if (negativeTarget) {
      throw new AppError(`Неизвестная валюта: ${target}`, 404);
    }
  }

  const rates: Record<string, number> = {};
  const missingTargets: string[] = [];

  // Получаем курсы из БД одним запросом
  const cachedRates = await getCachedRates(base, uniqueTargets);

  const cacheMap = new Map(
    cachedRates.map((item) => [item.target, item])
  );

  for (const target of uniqueTargets) {
    const cached = cacheMap.get(target);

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

  if (missingTargets.length === 0) {
    return { base, rates };
  }

  let allRates: Record<string, number>;

  // Запрашиваем курсы у внешнего API
  try {
    const response = await axios.get(
      `https://open.er-api.com/v6/latest/${base}`,
      { timeout: 5000 }
    );

    const data = response.data;

    if (
      data.result === 'error' &&
      data['error-type'] === 'unsupported-code'
    ) {
      memoryCache.set(
        getNegativeCacheKey(base),
        true,
        NEGATIVE_CACHE_TTL_MS
      );

      throw new AppError('Неизвестная базовая валюта', 404);
    }

    if (
      data.result !== 'success' ||
      !data.rates ||
      typeof data.rates !== 'object'
    ) {
      throw new Error('Некорректный ответ API');
    }

    allRates = data.rates;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error('Ошибка внешнего API:', error);
    throw new AppError('Сторонний API недоступен', 503);
  }

  const ratesToSave: Record<string, number> = {};

  // Проверяем наличие каждой целевой валюты
  for (const target of missingTargets) {
    const rate = allRates[target];

    if (typeof rate !== 'number' || !Number.isFinite(rate)) {
      memoryCache.set(
        getNegativeCacheKey(base, target),
        true,
        NEGATIVE_CACHE_TTL_MS
      );

      throw new AppError(`Неизвестная валюта: ${target}`, 404);
    }

    rates[target] = rate;
    ratesToSave[target] = rate;
  }

  // Сохраняем курсы отдельно от запроса к внешнему API
  try {
    await saveCachedRates(base, ratesToSave);
  } catch (error) {
    console.error('Не удалось сохранить курсы в БД:', error);
  }

  return { base, rates };
};
