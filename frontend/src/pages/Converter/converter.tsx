
import { useState, useEffect } from "react";
import { getCurrencies, getRates } from "../../services/api";

function Converter() {
    const [amount, setAmount] = useState("");
    const [fromCurrency, setFromCurrency] = useState("USD");
    const [toCurrency, setToCurrency] = useState("EUR");
    const [currencies, setCurrencies] = useState<string[]>([]);
    const [rate, setRate] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Загрузка списка валют
    useEffect(() => {
        const loadCurrencies = async () => {
            try {
                const data = await getCurrencies();
                setCurrencies(data);
            } catch (error) {
                console.error("Ошибка загрузки валют:", error);
                setError("Не удалось загрузить список валют");
            }
        };

        loadCurrencies();
    }, []);

    // Загрузка курса валют
    useEffect(() => {
        let cancelled = false;
        const loadRate = async () => {
            
            
            if (fromCurrency === toCurrency) {
                if (!cancelled){
                    setRate(1);
                    setError("");
                }
                return;
             }


            try {
                setLoading(true);
                setError("");

                const data = await getRates(fromCurrency, [toCurrency]);

                const currentRate = data.rates[toCurrency];

                if (typeof currentRate !== "number") {
                    throw new Error("Курс валюты не найден");
                }

                if (!cancelled){
                    setRate(currentRate);
                }
            } catch (error) {
                console.error("Ошибка загрузки курса:", error);
                if (!cancelled){
                    setRate(null);
                    setError("Не удалось загрузить курс валют");
                }
            } finally {
                if (!cancelled){
                    setLoading(false);
                }
            }
        };

        loadRate();
        return() =>{
            cancelled = true;
        }
    }, [fromCurrency, toCurrency]);

    // Расчёт результата
    const convertedAmount =
        amount.trim() !== "" && Number(amount) >= 0 && rate !== null
            ? Number(amount) * rate
            : null;

    return (
        <main className="min-h-screen bg-slate-100 px-4 py-10">
            <section className="mx-auto max-w-2xl">
                <h1 className="text-center text-3xl font-bold text-slate-800">
                    Currency Converter
                </h1>

                <p className="mt-3 text-center text-sm text-slate-500">
                    Convert currencies quickly and easily
                </p>

                <div className="mt-8 rounded-2xl bg-white p-3 shadow-sm">
                    <div className="rounded-xl bg-slate-50 p-4">
                        <label className="block text-xs text-slate-500">
                            AMOUNT
                        </label>

                        <input
                            type="number"
                            min="0"
                            placeholder="Enter amount"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            className="mt-2 w-full bg-transparent text-xl font-semibold text-slate-800 outline-none"
                        />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-2 block text-xs text-slate-500">
                                FROM
                            </label>

                            <select
                                value={fromCurrency}
                                onChange={(event) =>
                                    setFromCurrency(event.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none"
                            >
                                {currencies.map((currency) => (
                                    <option key={currency} value={currency}>
                                        {currency}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs text-slate-500">
                                TO
                            </label>

                            <select
                                value={toCurrency}
                                onChange={(event) =>
                                    setToCurrency(event.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none"
                            >
                                {currencies.map((currency) => (
                                    <option key={currency} value={currency}>
                                        {currency}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="mt-3 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                        Convert
                    </button>

                    {loading && (
                        <p className="mt-4 text-center text-sm text-slate-500">
                            Loading exchange rate...
                        </p>
                    )}

                    {error && (
                        <p className="mt-4 text-center text-sm text-red-500">
                            {error}
                        </p>
                    )}

                    {rate !== null && !loading && !error && (
                        <p className="mt-4 text-center text-sm text-slate-600">
                            1 {fromCurrency} = {rate.toFixed(4)} {toCurrency}
                        </p>
                    )}

                    {convertedAmount !== null &&
                        rate !== null &&
                        !loading &&
                        !error && (
                            <div className="mt-4 rounded-xl bg-blue-50 p-4 text-center">
                                <p className="text-sm text-slate-500">
                                    Converted amount
                                </p>

                                <p className="mt-1 text-2xl font-bold text-blue-700">
                                    {convertedAmount.toFixed(2)} {toCurrency}
                                </p>
                            </div>
                        )}
                </div>
            </section>
        </main>
    );
}

export default Converter;
