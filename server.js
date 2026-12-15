// Точка входа: собираем Express-приложение и монтируем роуты.
require('dotenv').config();          // читаем .env в process.env
const express = require('express');
const path = require('path');

const app = express();

// Разбор JSON-тел запросов (для POST/PATCH)
app.use(express.json());

// Раздаём статику из public/ — наш фронтенд
app.use(express.static(path.join(__dirname, 'public')));

// API-роуты
app.use('/api/auth', require('./routes/auth'));   // /api/auth/register, /api/auth/login
app.use('/api/cars', require('./routes/cars'));   // /api/cars/... (CRUD машин и работ)

// Единый обработчик ошибок: любой next(err) или throw в async попадает сюда
app.use((err, req, res, next) => {
  console.error('[error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`➜ http://localhost:${PORT}`));