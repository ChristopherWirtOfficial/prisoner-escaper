// Static map definition and spatial helpers.
// For v0: a tiny prison — a 3x3 cell in the top-left, a corridor opening east and south.

export type TileKind = "floor" | "wall";

export type Coord = { x: number; y: number };
export type Dir = "N" | "S" | "E" | "W";

export const GRID_W = 7;
export const GRID_H = 7;

// Row-major. W = wall, . = floor.
const MAP_ROWS = [
  "WWWWWWW",
  "W...W.W",
  "W...W.W",
  "W.....W",
  "WWW...W",
  "W.....W",
  "WWWWWWW",
] as const;

export const START: Coord = { x: 2, y: 2 };

export function tileAt({ x, y }: Coord): TileKind | null {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) return null;
  const row = MAP_ROWS[y];
  if (!row) return null;
  const ch = row[x];
  if (ch === "W") return "wall";
  if (ch === ".") return "floor";
  return null;
}

export function inBounds({ x, y }: Coord): boolean {
  return x >= 0 && x < GRID_W && y >= 0 && y < GRID_H;
}

export function isPassable(c: Coord): boolean {
  return tileAt(c) === "floor";
}

const DIR_DELTA: Record<Dir, Coord> = {
  N: { x: 0, y: -1 },
  S: { x: 0, y: 1 },
  E: { x: 1, y: 0 },
  W: { x: -1, y: 0 },
};

export function step(from: Coord, dir: Dir): Coord {
  const d = DIR_DELTA[dir];
  return { x: from.x + d.x, y: from.y + d.y };
}

export function neighbors(c: Coord): Coord[] {
  return (["N", "S", "E", "W"] as const).map((d) => step(c, d)).filter(inBounds);
}

export function keyOf(c: Coord): string {
  return `${c.x},${c.y}`;
}
