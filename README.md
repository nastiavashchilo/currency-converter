# Currency Converter API

Бэкенд-приложение для конвертации валют. Является прослойкой между клиентским приложением и сторонними API, предоставляющими информацию о курсах валют.

## Стек технологий

- **Node.js** (LTS)
- **TypeScript**
- **Express**
- **PostgreSQL** (драйвер `pg`)
- **Axios**
- **Swagger** (документация)
- **Vitest** (тестирование)

## Установка и запуск

### 1. Клонирование репозитория

```bash
git clone https://gitlab.12devs.com/training/internship/2026_interns/avashchilo/currency-converter.git
cd currency-converter
```

### 2. Установка зависимостей

```bash
npm install
```

### 3. Настройка переменных окружения

Создайте файл `.env` в корне проекта на основе `.env.example`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=currency_converter
DB_USER=postgres
DB_PASSWORD=your_password
NODE_ENV=development
```

Укажите собственные данные для подключения к PostgreSQL.

### 4. Настройка базы данных

Для работы приложения необходим PostgreSQL.

Создайте базу данных:

```sql
CREATE DATABASE currency_converter;
```

Выполните SQL-файл для создания таблиц:

```bash
psql -U postgres -d currency_converter -f database/schema.sql
```

### 5. Запуск backend

В режиме разработки:

```bash
npm run dev
```

Сборка проекта:

```bash
npm run build
```

Запуск собранного приложения:

```bash
npm start
```

Backend работает на порту `3000`.

### 6. API-маршруты

- `GET /api/currencies` — получение списка доступных валют.
- `GET /api/rates` — получение курсов валют.
- `POST /api/user` — создание пользователя.
- `/api-docs` — Swagger-документация API.

Swagger-документация доступна по адресу:

`http://localhost:3000/api-docs`

### 7. Запуск frontend

Перейдите в папку frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend отправляет API-запросы через прокси на backend, работающий по адресу `http://localhost:3000`.

### 8. Запуск тестов

Для запуска unit-тестов backend выполните:

```bash
npm test
```0