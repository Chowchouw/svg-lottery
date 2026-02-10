import Database from "better-sqlite3";

const db = new Database("data.sqlite");

db.exec(`
CREATE TABLE IF NOT EXISTS draws (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game TEXT NOT NULL,
  draw_date TEXT NOT NULL,
  draw_label TEXT,
  draw_no INTEGER,
  payload_json TEXT NOT NULL,
  source TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_draws_game_date ON draws(game, draw_date);
`);

export function insertDraw(input: {
  game: string;
  draw_date: string;
  draw_label?: string | null;
  draw_no?: number | null;
  payload: any;
  source?: string | null;
}) {
  db.prepare(
    `INSERT INTO draws (game, draw_date, draw_label, draw_no, payload_json, source)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    input.game,
    input.draw_date,
    input.draw_label ?? null,
    input.draw_no ?? null,
    JSON.stringify(input.payload),
    input.source ?? null
  );
}

export function listDraws(game: string, limit = 50) {
  return db
    .prepare(`SELECT * FROM draws WHERE game=? ORDER BY draw_date DESC, id DESC LIMIT ?`)
    .all(game, limit);
}
