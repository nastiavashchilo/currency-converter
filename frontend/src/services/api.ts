import type { RatesResponse } from "../types/currency";

const API_URL = '/api';

export const getCurrencies = async (): Promise<string[]> => {
    const response = await fetch(`${API_URL}/currencies`, {
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error('Не удалось получить список валют');
    }

    return response.json();
};

export const getRates = async (base: string, targets: string[]): Promise<RatesResponse> => {
    const targetsString = targets.join(',');
    const url = `${API_URL}/rates?base=${base}&targets=${targetsString}`;

    const response = await fetch(url, {
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error('Не удалось получить курсы валют');
    }

    return response.json();
};