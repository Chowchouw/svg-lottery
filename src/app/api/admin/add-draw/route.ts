import { NextResponse } from "next/server";
import { insertDraw } from "@/lib/db";
import { GAMES } from "@/lib/games";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "invalid json" }, { status: 400 });

  const game = String(body.game || "").toLowerCase();
  if (!game || !(game in GAMES)) {
    return NextResponse.json({ error: "unknown game" }, { status: 400 });
  }

  const g = GAMES[game as keyof typeof GAMES];
  if (g.kind === "instant") {
    return NextResponse.json({ error: "instant games have no draw results" }, { status: 400 });
  }

  if (!body.draw_date || !body.payload) {
    return NextResponse.json({ error: "draw_date and payload required" }, { status: 400 });
  }

  insertDraw({
    game,
    draw_date: String(body.draw_date),
    draw_label: body.draw_label ? String(body.draw_label) : null,
    draw_no: body.draw_no ?? null,
    payload: body.payload,
    source: body.source ?? "manual",
  });

  return NextResponse.json({ ok: true });
}
