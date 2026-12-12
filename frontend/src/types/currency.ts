export type RatesResponse  = {
    base: string,
    rates: {
        [currency: string] : number
    }
}