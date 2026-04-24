import { useAtomValue } from "jotai";
import { Box } from "@chakra-ui/react";
import { GRID_H, GRID_W, keyOf, tileAt, type Coord } from "../state/grid";
import { xpByKeyAtom, levelFor, xpGet } from "../state/familiarity";
import { positionAtom } from "../state/day";
import { visibilityFor } from "../state/vision";
import { lastActionAtAtom } from "../state/actions";
import { realNowAtom } from "../state/clock";

const TILE_SIZE = 56;
const TILE_GAP = 2;
const RADIUS = 4;

const SVG_W = GRID_W * TILE_SIZE + (GRID_W - 1) * TILE_GAP;
const SVG_H = GRID_H * TILE_SIZE + (GRID_H - 1) * TILE_GAP;

function tileColor(kind: "floor" | "wall" | null, clarity: number): string {
  if (kind === null) return "#000";
  // Interpolate from dim bg (low clarity) to bright tile color (high clarity).
  if (kind === "wall") {
    // walls stay dark-ish even when clear — they're obstacles, not objectives
    const base = 0x12;
    const top = 0x22;
    const v = Math.round(base + (top - base) * clarity);
    const hex = v.toString(16).padStart(2, "0");
    return `#${hex}${hex}${Math.min(v + 2, 255).toString(16).padStart(2, "0")}`;
  }
  // floor: from very dark to warm stone
  // rgb(20,22,28) -> rgb(74,82,96)
  const r = Math.round(20 + (74 - 20) * clarity);
  const g = Math.round(22 + (82 - 22) * clarity);
  const b = Math.round(28 + (96 - 28) * clarity);
  return `rgb(${r},${g},${b})`;
}

function TileCell({ coord }: { coord: Coord }) {
  const xpByKey = useAtomValue(xpByKeyAtom);
  const player = useAtomValue(positionAtom);
  const lastActionAt = useAtomValue(lastActionAtAtom);
  const realNow = useAtomValue(realNowAtom);

  const kind = tileAt(coord);
  const vis = visibilityFor(coord, player, xpByKey);
  const revealed = vis.revealed;
  const shownKind = revealed ? kind : null;
  const fill = tileColor(shownKind, vis.clarity);

  const x = coord.x * (TILE_SIZE + TILE_GAP);
  const y = coord.y * (TILE_SIZE + TILE_GAP);

  // Flash overlay on the player's tile when an action just occurred.
  const isPlayerTile = vis.isHere;
  const flashAge = realNow - lastActionAt;
  const flashAlpha =
    isPlayerTile && lastActionAt > 0 && flashAge < 420
      ? Math.max(0, 1 - flashAge / 420) * 0.35
      : 0;

  const moveLevel = revealed ? levelFor(xpGet(xpByKey, coord, "move")) : 0;
  const lookLevel = revealed ? levelFor(xpGet(xpByKey, coord, "look")) : 0;

  const strokeColor = isPlayerTile
    ? "rgba(233, 185, 73, 0.9)"
    : vis.isAdjacent
      ? "rgba(120, 130, 145, 0.35)"
      : "rgba(60, 66, 74, 0.4)";
  const strokeWidth = isPlayerTile ? 2 : 1;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={TILE_SIZE}
        height={TILE_SIZE}
        rx={RADIUS}
        ry={RADIUS}
        fill={fill}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
      {flashAlpha > 0 && (
        <rect
          x={x}
          y={y}
          width={TILE_SIZE}
          height={TILE_SIZE}
          rx={RADIUS}
          ry={RADIUS}
          fill={`rgba(245, 212, 124, ${flashAlpha})`}
          pointerEvents="none"
        />
      )}
      {revealed && shownKind === "floor" && (moveLevel > 0 || lookLevel > 0) && (
        <g pointerEvents="none">
          {/* tiny level pips in bottom-left */}
          {moveLevel > 0 && (
            <text
              x={x + 5}
              y={y + TILE_SIZE - 6}
              fontSize="9"
              fontFamily="ui-monospace, monospace"
              fill="rgba(233, 185, 73, 0.7)"
            >
              {`m${moveLevel}`}
            </text>
          )}
          {lookLevel > 0 && (
            <text
              x={x + TILE_SIZE - 16}
              y={y + TILE_SIZE - 6}
              fontSize="9"
              fontFamily="ui-monospace, monospace"
              fill="rgba(169, 176, 184, 0.75)"
            >
              {`l${lookLevel}`}
            </text>
          )}
        </g>
      )}
    </g>
  );
}

function PlayerMarker() {
  const player = useAtomValue(positionAtom);
  const lastActionAt = useAtomValue(lastActionAtAtom);
  const realNow = useAtomValue(realNowAtom);

  const cx = player.x * (TILE_SIZE + TILE_GAP) + TILE_SIZE / 2;
  const cy = player.y * (TILE_SIZE + TILE_GAP) + TILE_SIZE / 2;

  const pulseAge = realNow - lastActionAt;
  const pulseT = lastActionAt > 0 ? Math.min(1, pulseAge / 420) : 1;
  const pulseRadius = TILE_SIZE / 2 - 4 + (1 - pulseT) * 10;
  const pulseAlpha = (1 - pulseT) * 0.4;

  return (
    <g pointerEvents="none">
      {pulseAlpha > 0 && (
        <circle cx={cx} cy={cy} r={pulseRadius} fill="none" stroke={`rgba(245, 212, 124, ${pulseAlpha})`} strokeWidth={2} />
      )}
      <circle cx={cx} cy={cy} r={TILE_SIZE / 2 - 14} fill="rgba(245, 212, 124, 0.18)" />
      <circle cx={cx} cy={cy} r={TILE_SIZE / 2 - 20} fill="#e9b949" />
    </g>
  );
}

export function GridView() {
  const tiles: Coord[] = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      tiles.push({ x, y });
    }
  }
  return (
    <Box
      bg="bg.0"
      borderRadius="md"
      p={3}
      borderWidth="1px"
      borderColor="tile.edge"
      display="inline-block"
    >
      <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} role="img" aria-label="prison grid">
        {tiles.map((c) => (
          <TileCell key={keyOf(c)} coord={c} />
        ))}
        <PlayerMarker />
      </svg>
    </Box>
  );
}
