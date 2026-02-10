"use client";

import { useEffect, useMemo, useState } from "react";

type GameId = "super6" | "lotto" | "3d" | "play4" | "instacash" | "scratchy";

const GAME_LIST: { id: GameId; title: string; kind: "draw" | "instant" }[] = [
  { id: "super6", title: "Super 6", kind: "draw" },
  { id: "lotto", title: "Lotto", kind: "draw" },
  { id: "3d", title: "3D", kind: "draw" },
  { id: "play4", title: "Play 4", kind: "draw" },
  { id: "instacash", title: "InstaCash", kind: "instant" },
  { id: "scratchy", title: "Scratchy", kind: "instant" },
];

type ResultRow = {
  id: number;
  draw_date: string;
  draw_label: string | null;
  draw_no: number | null;
  payload: any;
  source: string | null;
};

export default function Home() {
  const [game, setGame] = useState<GameId>("super6");
  const [kind, setKind] = useState<"draw" | "instant">("draw");
  const [info, setInfo] = useState<string>("");
  const [results, setResults] = useState<ResultRow[]>([]);
  const current = useMemo(() => GAME_LIST.find((g) => g.id === game)!, [game]);

  async function load() {
    setInfo("");
    setResults([]);

    const res = await fetch(`/api/results?game=${game}`, { cache: "no-store" });
    const data = await res.json();

    setKind(data.kind);
    if (data.kind === "instant") {
      setInfo(data.info || "No draw results for this game.");
      return;
    }

    setResults(data.results || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);

  function renderPayload(g: GameId, payload: any) {
    if (!payload) return null;

    if (g === "super6") {
      const nums = payload.mainNumbers?.join(" - ");
      return (
        <div style={{ fontFamily: "monospace" }}>
          {nums}
          {payload.freeLetter ? <span> | Letter: {payload.freeLetter}</span> : null}
        </div>
      );
    }

    if (g === "lotto") {
      const nums = payload.mainNumbers?.join(" - ");
      return (
        <div style={{ fontFamily: "monospace" }}>
          {nums}
          {payload.bonusBall != null ? <span> | Bonus: {payload.bonusBall}</span> : null}
          {payload.freeLetter ? <span> | Letter: {payload.freeLetter}</span> : null}
        </div>
      );
    }

    if (g === "3d") {
      return (
        <div style={{ fontFamily: "monospace" }}>
          BIG: {payload.big ?? "-"} | MID: {payload.mid ?? "-"} | LITTLE: {payload.little ?? "-"}
        </div>
      );
    }

    if (g === "play4") {
      return <div style={{ fontFamily: "monospace" }}>Number: {payload.number ?? "-"}</div>;
    }

    return <pre style={{ margin: 0 }}>{JSON.stringify(payload, null, 2)}</pre>;
  }

  return (
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>Saint Vincent Lottery Results</h1>

      <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <label>
          Game:&nbsp;
          <select value={game} onChange={(e) => setGame(e.target.value as GameId)}>
            {GAME_LIST.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </label>

        <button onClick={load}>Refresh</button>
      </div>

      <p style={{ marginTop: 10, opacity: 0.75 }}>
        Suggestions (when added) are for entertainment only; past results do not predict future outcomes.
      </p>

      {kind === "instant" ? (
        <div style={{ marginTop: 14, border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
          <b>{current.title}</b>
          <div style={{ marginTop: 6 }}>{info}</div>
        </div>
      ) : (
        <section style={{ marginTop: 14 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Latest Results</h2>

          {results.length === 0 ? (
            <div style={{ marginTop: 10, opacity: 0.7 }}>
              No results yet. Insert some using the admin endpoint, then refresh.
            </div>
          ) : (
            <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
              {results.map((r) => (
                <div key={r.id} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                    <div>
                      <b>{r.draw_date}</b>
                      {r.draw_label ? <span> · {r.draw_label}</span> : null}
                      {r.draw_no != null ? <span> · Draw #{r.draw_no}</span> : null}
                    </div>
                    <div style={{ opacity: 0.7 }}>{r.source ?? ""}</div>
                  </div>

                  <div style={{ marginTop: 8 }}>{renderPayload(game, r.payload)}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
