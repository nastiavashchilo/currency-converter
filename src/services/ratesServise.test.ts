
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchRates } from './ratesServise';
import { getCachedRates } from '../repositories/ratesCacheRepository';
import { memoryCache } from '../lib/memoryCache';
import { AppError } from '../utils/AppError';
import axios from 'axios';

vi.mock('../repositories/ratesCacheRepository', () => ({
  getCachedRates: vi.fn(),
  saveCachedRates: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock('../lib/memoryCache', () => ({
  memoryCache: {
    get: vi.fn(() => null),
    set: vi.fn(),
  },
}));

describe('fetchRates', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(getCachedRates).mockResolvedValue([]);
    vi.mocked(memoryCache.get).mockReturnValue(null);
  });

  // 1. Свежий курс в БД
  it('возвращает свежий курс из БД', async () => {
    vi.mocked(getCachedRates).mockResolvedValue([
      {
        target: 'USD',
        rate: '1.08',
        updated_at: new Date(),
      },
    ]);

    const result = await fetchRates('EUR', ['USD']);

    expect(result).toEqual({
      base: 'EUR',
      rates: {
        USD: 1.08,
      },
    });

    expect(axios.get).not.toHaveBeenCalled();
  });

  // 2. Устаревший курс
  it('запрашивает новый курс, если старый устарел', async () => {
    const oldDate = new Date(Date.now() - 25 * 60 * 60 * 1000);

    vi.mocked(getCachedRates).mockResolvedValue([
      {
        target: 'USD',
        rate: '1.05',
        updated_at: oldDate,
      },
    ]);

    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'success',
        rates: {
          USD: 1.08,
        },
      },
    });

    const result = await fetchRates('EUR', ['USD']);

    expect(result).toEqual({
      base: 'EUR',
      rates: {
        USD: 1.08,
      },
    });

    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  // 3. Курс ровно на границе 24 часов
  it('запрашивает новый курс, если прошло ровно 24 часа', async () => {
    const oldDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

    vi.mocked(getCachedRates).mockResolvedValue([
      {
        target: 'USD',
        rate: '1.05',
        updated_at: oldDate,
      },
    ]);

    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'success',
        rates: {
          USD: 1.08,
        },
      },
    });

    const result = await fetchRates('EUR', ['USD']);

    expect(result).toEqual({
      base: 'EUR',
      rates: {
        USD: 1.08,
      },
    });

    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  // 4. Частичный кэш
  it('получает через API только отсутствующий в БД курс', async () => {
    vi.mocked(getCachedRates).mockResolvedValue([
      {
        target: 'USD',
        rate: '1.08',
        updated_at: new Date(),
      },
    ]);

    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'success',
        rates: {
          USD: 1.08,
          GBP: 0.85,
        },
      },
    });

    const result = await fetchRates('EUR', ['USD', 'GBP']);

    expect(result).toEqual({
      base: 'EUR',
      rates: {
        USD: 1.08,
        GBP: 0.85,
      },
    });

    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  // 5. Несколько отсутствующих курсов
  it('получает несколько отсутствующих в БД курсов за один запрос к API', async () => {
    vi.mocked(getCachedRates).mockResolvedValue([]);

    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'success',
        rates: {
          USD: 1.08,
          GBP: 0.85,
        },
      },
    });

    const result = await fetchRates('EUR', ['USD', 'GBP']);

    expect(result).toEqual({
      base: 'EUR',
      rates: {
        USD: 1.08,
        GBP: 0.85,
      },
    });

    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  // 6. Неизвестная целевая валюта
  it('выбрасывает ошибку 404, если целевая валюта неизвестна', async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'success',
        rates: {
          USD: 1.08,
        },
      },
    });

    await expect(
      fetchRates('EUR', ['GBP'])
    ).rejects.toMatchObject({
      message: 'Неизвестная валюта: GBP',
      statusCode: 404,
    });
  });

  // 7. Неизвестная базовая валюта
  it('выбрасывает ошибку 404, если базовая валюта неизвестна', async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'error',
        'error-type': 'unsupported-code',
      },
    });

    await expect(
      fetchRates('XXX', ['USD'])
    ).rejects.toBeInstanceOf(AppError);

    await expect(
      fetchRates('XXX', ['USD'])
    ).rejects.toMatchObject({
      message: 'Неизвестная базовая валюта',
      statusCode: 404,
    });
  });

  // 8. Внешний API недоступен
  it('выбрасывает ошибку 503, если внешний API недоступен', async () => {
    vi.mocked(axios.get).mockRejectedValue(
      new Error('Network Error')
    );

    await expect(
      fetchRates('EUR', ['USD'])
    ).rejects.toMatchObject({
      message: 'Сторонний API недоступен',
      statusCode: 503,
    });
  });

  // 9. Некорректный ответ API
  it('выбрасывает ошибку 503 при некорректном ответе API', async () => {
    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'success',
        rates: null,
      },
    });

    await expect(
      fetchRates('EUR', ['USD'])
    ).rejects.toMatchObject({
      message: 'Сторонний API недоступен',
      statusCode: 503,
    });
  });

  // 10. Дубликаты валют
  it('удаляет дубликаты валют и запрашивает курс один раз', async () => {
    vi.mocked(getCachedRates).mockResolvedValue([]);

    vi.mocked(axios.get).mockResolvedValue({
      data: {
        result: 'success',
        rates: {
          USD: 1.08,
          GBP: 0.85,
        },
      },
    });

    const result = await fetchRates(
      'EUR',
      ['USD', 'USD', 'GBP', 'GBP']
    );

    expect(result).toEqual({
      base: 'EUR',
      rates: {
        USD: 1.08,
        GBP: 0.85,
      },
    });

    expect(getCachedRates).toHaveBeenCalledWith(
      'EUR',
      ['USD', 'GBP']
    );

    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});
