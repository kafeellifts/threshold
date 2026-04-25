import Database from 'better-sqlite3';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = resolve(__dirname, 'database.sqlite');
const db = new Database(dbPath, { verbose: console.log });

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Initialize schema
function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      raw_input TEXT,
      friction_type TEXT,
      friction_reason TEXT,
      zero_moment TEXT,
      zero_moment_type TEXT,
      pre_built_content TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      threshold_crossed_at DATETIME,
      done_at DATETIME,
      energy_score INTEGER
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT UNIQUE,
      tasks_added INTEGER DEFAULT 0,
      thresholds_crossed INTEGER DEFAULT 0,
      tasks_done INTEGER DEFAULT 0
    );
  `);
}

initDB();

export default db;
