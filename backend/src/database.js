import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'recipes.db');

let db = null;

export function getDb() {
  if (!db) {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    migrate(db);
  }
  return db;
}

function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      normalized_name TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      short_description TEXT DEFAULT '',
      ingredients TEXT DEFAULT '[]',
      steps TEXT DEFAULT '[]',
      estimated_time TEXT DEFAULT '',
      servings TEXT DEFAULT '',
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      source_platform TEXT DEFAULT '',
      source_url TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      telegram_message_id INTEGER UNIQUE,
      telegram_date TEXT DEFAULT '',
      review_status TEXT NOT NULL DEFAULT 'pending'
        CHECK(review_status IN ('pending','approved','rejected','incomplete')),
      is_favorite INTEGER DEFAULT 0,
      raw_text TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS imported_messages (
      message_id INTEGER PRIMARY KEY,
      processed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL DEFAULT 'completed',
      classification TEXT NOT NULL DEFAULT 'not_recipe',
      recipe_id INTEGER REFERENCES recipes(id) ON DELETE SET NULL
    );
  `);

  db.exec(`CREATE INDEX IF NOT EXISTS idx_recipes_status ON recipes(review_status);`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_recipes_category ON recipes(category_id);`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_recipes_msg ON recipes(telegram_message_id);`);
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
