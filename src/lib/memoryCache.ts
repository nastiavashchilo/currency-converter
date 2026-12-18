
type CacheEntry = {
  data: any;
  expiresAt: number;
};

class MemoryCache {
  private cache: Map<string, CacheEntry> = new Map();
  private readonly maxEntries = 1000;

  constructor() {
    // Автоматическая очистка просроченных записей каждую минуту
    setInterval(() => {
      this.cleanup();
    }, 60 * 1000).unref();
  }

  // Удаление просроченных записей
  private cleanup() {
    const now = Date.now();

    for (const [key, entry] of this.cache) {
      if (now >= entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  // Добавление записи в кэш
  set(key: string, data: any, ttlMs: number) {
    // Сначала удаляем просроченные записи
    this.cleanup();

    // Если ключ новый и кэш заполнен, удаляем самую старую запись
    if (!this.cache.has(key) && this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;

      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttlMs,
    });
  }

  // Получение записи из кэша
  get(key: string): any | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() >= entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }
}

export const memoryCache = new MemoryCache();
