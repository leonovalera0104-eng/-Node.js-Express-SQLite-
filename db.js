// Хранилище — SQLite через better-sqlite3 (синхронный API, не нужен отдельный сервер БД).
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'data.db'));

// WAL — быстрее для параллельных чтений, безопаснее при сбоях
db.pragma('journal_mode = WAL');
// Включаем внешние ключи — нужны для ON DELETE CASCADE
db.pragma('foreign_keys = ON');

// Создаём схему, если её ещё нет.
// Миграции для простоты встроены — при росте проекта выносим в папку migrations/.
db.exec(`
  -- Пользователи системы
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- Автомобили пользователя (у одного пользователя — много машин)
  CREATE TABLE IF NOT EXISTS cars (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER,
    plate TEXT,                                -- госномер
    current_mileage INTEGER DEFAULT 0,         -- актуальный пробег (обновляется при работах)
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- Записи о работах по конкретной машине
  CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    date TEXT NOT NULL,                        -- дата работ, 'YYYY-MM-DD'
    mileage INTEGER NOT NULL,                  -- пробег на момент работ
    work_type TEXT NOT NULL,                   -- тип работ (ТО, шины, тормоза...)
    description TEXT DEFAULT '',               -- что сделано
    parts TEXT DEFAULT '',                     -- использованные запчасти
    cost REAL DEFAULT 0,                       -- стоимость в рублях
    notes TEXT DEFAULT '',                     -- свободные заметки
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- Индексы: ускоряют частые запросы
  CREATE INDEX IF NOT EXISTS idx_cars_user    ON cars(user_id);
  CREATE INDEX IF NOT EXISTS idx_records_car  ON records(car_id);
  CREATE INDEX IF NOT EXISTS idx_records_date ON records(car_id, date);
`);

module.exports = db;