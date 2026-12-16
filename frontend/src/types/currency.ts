export type RatesResponse  = {
    base: string,
    rates: {
        [currency: string] : number
    }
}

export type UserSettings = {
    user_id: string;
    base_currency: string;
    favorites: string[];
    created_at: string;
    updated_at: string;
};