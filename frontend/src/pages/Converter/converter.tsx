
import { useState } from "react";

function Converter() {
    const [amount, setAmount] = useState("");
    const [fromCurrency, setFromCurrency] = useState("USD");
    const [toCurrency, setToCurrency] = useState("EUR");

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
                                onChange={(event) => setFromCurrency(event.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none"
                            >
                                <option value="USD">USD 🇺🇸</option>
                                <option value="EUR">EUR 🇪🇺</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs text-slate-500">
                                TO
                            </label>

                            <select
                                value={toCurrency}
                                onChange={(event) => setToCurrency(event.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none"
                            >
                                <option value="EUR">EUR 🇪🇺</option>
                                <option value="USD">USD 🇺🇸</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="mt-3 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                        Convert
                    </button>

                    <div className="mt-3 rounded-xl bg-blue-50 p-4">
                        <p className="text-xs text-slate-500">
                            CONVERTED AMOUNT
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Converter;
