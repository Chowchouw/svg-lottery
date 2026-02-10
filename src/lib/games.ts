export const GAMES = {
  super6: { title: "Super 6", kind: "draw" as const },
  lotto: { title: "Lotto", kind: "draw" as const },
  "3d": { title: "3D", kind: "draw" as const },
  play4: { title: "Play 4", kind: "draw" as const },
  instacash: { title: "InstaCash", kind: "instant" as const },
  scratchy: { title: "Scratchy", kind: "instant" as const },
};

export type GameId = keyof typeof GAMES;
