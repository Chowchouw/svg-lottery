import { NextResponse } from "next/server";
import { listDraws } from "@/lib/db";
import { GAMES } from "@/lib/games";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const game = (searchParams.get("game") || "").toLowerCase();

  if (!game || !(game in GAMES)) {
    return NextResponse.json({ error: "unknown game" }, { status: 400 });
  }

  const g = GAMES[game as keyof typeof GAMES];
  if (g.kind === "instant") {
    return NextResponse.json({
      game,
      kind: "instant",
      info: "No draw results for this game.",
    });
  }

  const rows = listDraws(game, 50).map((r: any) => ({
    id: r.id,
    game: r.game,
    draw_date: r.draw_date,
    draw_label: r.draw_label,
    draw_no: r.draw_no,
    payload: JSON.parse(r.payload_json),
    source: r.source,
    created_at: r.created_at,
  }));

  return NextResponse.json({ game, kind: "draw", results: rows });
}
