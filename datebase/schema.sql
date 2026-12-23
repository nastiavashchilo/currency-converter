-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    base_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    favorites TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Таблица кэша курсов валют
CREATE TABLE IF NOT EXISTS rates_cache (
    base VARCHAR(3) NOT NULL,
    target VARCHAR(3) NOT NULL,
    rate NUMERIC NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT rates_cache_base_target_unique UNIQUE (base, target)
);