import { sql } from "@vercel/postgres";

async function initDb() {
  await sql`
    CREATE TABLE IF NOT EXISTS draws (
      id SERIAL PRIMARY KEY,
      game TEXT NOT NULL,
      draw_date TEXT NOT NULL,
      draw_label TEXT,
      draw_no INTEGER,
      payload_json TEXT NOT NULL,
      source TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_draws_game_date ON draws(game, draw_date);`;
}

export async function insertDraw(input: {
  game: string;
  draw_date: string;
  draw_label?: string | null;
  draw_no?: number | null;
  payload: any;
  source?: string | null;
}) {
  await initDb();
  await sql`
    INSERT INTO draws (game, draw_date, draw_label, draw_no, payload_json, source)
    VALUES (
      ${input.game},
      ${input.draw_date},
      ${input.draw_label ?? null},
      ${input.draw_no ?? null},
      ${JSON.stringify(input.payload)},
      ${input.source ?? null}
    );
  `;
}

export async function listDraws(game: string, limit = 50) {
  await initDb();
  const { rows } = await sql`
    SELECT *
    FROM draws
    WHERE game = ${game}
    ORDER BY draw_date DESC, id DESC
    LIMIT ${limit};
  `;
  return rows;
}
