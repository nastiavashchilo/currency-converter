import { getCurrencies, getRates } from "../../services/api";
import { useState, useEffect } from "react";


function Rates(){
    const [currencies, setCurrencies] = useState<string[]>([]);
    const [baseCurrency, setBaseCurrency] = useState("USD");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCurrencies = async() =>{
            try{
                setLoading(true);

                const data = await getCurrencies();

                setCurrencies(data);
            } catch (error) {
                console.log('Ошибка загрyзки валюты: ', error);
                setError('Не удалось загрузить списоа валют ');
            } finally{
                setLoading(false);
            }

        };

        loadCurrencies();
    }, [])

    useEffect(()=>{
        const targets = currencies.filter(
            (currency) => currency !== baseCurrency
        );

        const rates = getRates(baseCurrency, targets)
    },[])

    return(
        <main className="min-h-screen bg-slate-100 px-4 py-10">
            <section className="mx-auto max-w-2xl">
                <h1 className="text-center text-3xl font-bold text-slate-800"> Exchange Rates </h1>
                <p className="mt-3 text-center text-sm text-slate-500"> Check the latest exchange rates </p>
                <div className="mt-8 rounded-2xl bg-white p-3 shadow-sm">
                    <div className="rounded-xl bg-slate-50 p-4">
                        <label className="block  text-xs text-slate-500"> BASE CURRENCY </label>
                        <select 
                            value={baseCurrency} 
                            onChange={(event) => setBaseCurrency(event.target.value)} 
                            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm" 
                        >
                            {currencies.map((currency) => (
                                <option key={currency} value={currency}>
                                    {currency}
                                </option>
                            ))}
                        </select>{loading && <p>Loading currencies...</p>}
                        {error && <p className="text-red-500">{error}</p>}          

                    </div>
                </div>
            </section>
        </main>
    )
}

export default Rates;
