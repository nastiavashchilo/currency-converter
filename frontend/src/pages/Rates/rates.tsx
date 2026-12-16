
import { useState, useEffect } from "react";
import { getCurrencies, getRates, getUser, saveUser } from "../../services/api";
import type { UserSettings } from "../../types/currency";

function Rates() {
    const [currencies, setCurrencies] = useState<string[]>([]);
    const [baseCurrency, setBaseCurrency] = useState("USD");
    const [favorites, setFavorites] = useState<string[]>([]);
    const [rates, setRates] = useState<Record<string, number>>({});

    const [loading, setLoading] = useState(true);
    const [loadingRates, setLoadingRates] = useState(false);
    const [error, setError] = useState("");

    // Загружаем валюты и настройки пользователя
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [currenciesData, userData] = await Promise.all([
                    getCurrencies(),
                    getUser(),
                ]);

                setCurrencies(currenciesData);
                setBaseCurrency(userData.base_currency);
                setFavorites(userData.favorites);
            } catch (error) {
                console.error("Ошибка загрузки данных:", error);
                setError("Не удалось загрузить данные");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // Загружаем курсы при изменении базовой валюты
    useEffect(() => {
        if (currencies.length === 0) return;

        const loadRates = async () => {
            try {
                setLoadingRates(true);
                setError("");

                const targets = currencies.filter(
                    (currency) => currency !== baseCurrency
                );

                const data = await getRates(baseCurrency, targets);
                setRates(data.rates);
            } catch (error) {
                console.error("Ошибка загрузки курсов:", error);
                setError("Не удалось загрузить курсы валют");
            } finally {
                setLoadingRates(false);
            }
        };

        loadRates();
    }, [baseCurrency, currencies]);

    // Сохраняем настройки пользователя
    const updateUserSettings = async (
        newBaseCurrency: string,
        newFavorites: string[]
    ) => {
        try {
            const settings: Pick<UserSettings, "base_currency" | "favorites"> = {
                base_currency: newBaseCurrency,
                favorites: newFavorites,
            };

            await saveUser(settings);
        } catch (error) {
            console.error("Ошибка сохранения настроек:", error);
            setError("Не удалось сохранить настройки");
        }
    };

    // Изменяем базовую валюту
    const handleBaseCurrencyChange = (currency: string) => {
        setBaseCurrency(currency);
        updateUserSettings(currency, favorites);
    };

    // Добавляем или удаляем валюту из избранного
    const toggleFavorite = (currency: string) => {
        const newFavorites = favorites.includes(currency)
            ? favorites.filter((item) => item !== currency)
            : [...favorites, currency];

        setFavorites(newFavorites);
        updateUserSettings(baseCurrency, newFavorites);
    };

    if (loading) {
        return (
            <main className="min-h-screen bg-slate-100 p-8 text-center">
                Loading...
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-100 px-4 py-10">
            <section className="mx-auto max-w-2xl">
                <h1 className="text-center text-3xl font-bold text-slate-800">
                    Exchange Rates
                </h1>

                <p className="mt-3 text-center text-sm text-slate-500">
                    Check the latest exchange rates
                </p>

                {error && (
                    <p className="mt-4 text-center text-red-500">
                        {error}
                    </p>
                )}

                <div className="mt-8 rounded-2xl bg-white p-3 shadow-sm">
                    <div className="rounded-xl bg-slate-50 p-4">
                        <label className="block text-xs text-slate-500">
                            BASE CURRENCY
                        </label>

                        <select
                            value={baseCurrency}
                            onChange={(event) =>
                                handleBaseCurrencyChange(event.target.value)
                            }
                            className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                        >
                            {currencies.map((currency) => (
                                <option key={currency} value={currency}>
                                    {currency}
                                </option>
                            ))}
                        </select>
                    </div>

                    {loadingRates && (
                        <p className="p-4 text-center text-slate-500">
                            Loading rates...
                        </p>
                    )}

                    {!loadingRates &&
                        Object.keys(rates)
                            .sort(
                                (a, b) =>
                                    Number(favorites.includes(b)) -
                                    Number(favorites.includes(a))
                            )
                            .map((currency) => (
                                <div
                                    key={currency}
                                    className="mt-2 flex items-center justify-between rounded-xl border-b border-slate-200 bg-slate-50 p-4"
                                >
                                    <span className="font-medium text-slate-700">
                                        {currency}
                                    </span>

                                    <span className="text-slate-600">
                                        {rates[currency]}
                                    </span>

                                    <button
                                        onClick={() =>
                                            toggleFavorite(currency)
                                        }
                                        className="text-xl"
                                        aria-label={
                                            favorites.includes(currency)
                                                ? `Remove ${currency} from favorites`
                                                : `Add ${currency} to favorites`
                                        }
                                    >
                                        {favorites.includes(currency)
                                            ? "★"
                                            : "☆"}
                                    </button>
                                </div>
                            ))}
                </div>
            </section>
        </main>
    );
}

export default Rates;
