
const MAX_FAVORITES = 20;

export const isValidCurrencu = (currency: unknown): boolean => {
  return (
    typeof currency === 'string' &&
    /^[A-Z]{3}$/.test(currency)
  );
};

export const isValidFavorites = (favorites: unknown): boolean => {
  if (!Array.isArray(favorites)) {
    return false;
  }

  // Проверяем количество валют
  if (favorites.length > MAX_FAVORITES) {
    return false;
  }

  // Проверяем формат каждого кода валюты
  if (!favorites.every((item) => isValidCurrencu(item))) {
    return false;
  }

  // Проверяем отсутствие дубликатов
  return new Set(favorites).size === favorites.length;
};
