
import type { RatesResponse, UserSettings } from "../types/currency";

const API_URL = "/api";

// Получить список доступных валют
export const getCurrencies = async (): Promise<string[]> => {
    const response = await fetch(`${API_URL}/currencies`, {
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error("Не удалось получить список валют");
    }

    return response.json();
};

// Получить курсы валют
export const getRates = async (
    base: string,
    targets: string[]
): Promise<RatesResponse> => {
    const targetsString = targets.join(",");
    const url = `${API_URL}/rates?base=${base}&targets=${targetsString}`;

    const response = await fetch(url, {
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error("Не удалось получить курсы валют");
    }

    return response.json();
};

// Получить настройки пользователя
export const getUser = async (): Promise<UserSettings> => {
    const response = await fetch(`${API_URL}/user`, {
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error("Не удалось получить пользователя");
    }

    return response.json();
};

// Сохранить настройки пользователя

export const saveUser = async (
    settings: Pick<UserSettings, "base_currency" | "favorites">
): Promise<void> => {
    const response = await fetch(`${API_URL}/user`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
    });

    if (!response.ok) {
        throw new Error("Не удалось сохранить настройки пользователя");
    }
};
