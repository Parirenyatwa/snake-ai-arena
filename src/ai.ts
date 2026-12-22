import {
  ALL_DIRECTIONS,
  OPPOSITE,
  distance,
  inBounds,
  samePoint,
  step,
} from "./types";
import type { GameState, Point, Strategy } from "./types";

// A cell is safe if it's on the board and no living snake's body is on it.
function isSafe(p: Point, state: GameState): boolean {
  if (!inBounds(p)) return false;
  return !state.snakes.some(
    (s) => s.alive && s.body.some((seg) => samePoint(seg, p))
  );
}

// Greedy: take whichever safe move ends up closest to the food.
export const greedy: Strategy = (snake, state) => {
  const head = snake.body[0];

  // A snake can't reverse into its own neck.
  const options = ALL_DIRECTIONS.filter((d) => d !== OPPOSITE[snake.direction]);
  const safe = options.filter((d) => isSafe(step(head, d), state));

  if (safe.length === 0) return snake.direction; // trapped, no good moves

  safe.sort(
    (a, b) =>
      distance(step(head, a), state.food) - distance(step(head, b), state.food)
  );
  return safe[0];
};
const key = (p: Point) => `${p.x},${p.y}`;

// Cells a snake can't enter. Tails are left free because they move away.
function blockedCells(state: GameState): Set<string> {
  const blocked = new Set<string>();
  for (const s of state.snakes) {
    if (!s.alive) continue;
    s.body.slice(0, -1).forEach((p) => blocked.add(key(p)));
  }
  return blocked;
}

type PathNode = { p: Point; g: number; f: number; parent: PathNode | null };

// A*: returns the list of cells from start (excluded) to goal, or null.
function findPath(start: Point, goal: Point, blocked: Set<string>): Point[] | null {
  const open: PathNode[] = [
    { p: start, g: 0, f: distance(start, goal), parent: null },
  ];
  const bestG = new Map<string, number>([[key(start), 0]]);

  while (open.length > 0) {
    // Take the node with the lowest f score.
    let bi = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bi].f) bi = i;
    }
    const cur = open.splice(bi, 1)[0];

    if (samePoint(cur.p, goal)) {
      const path: Point[] = [];
      for (let n: PathNode | null = cur; n && n.parent; n = n.parent) {
        path.unshift(n.p);
      }
      return path;
    }

    for (const d of ALL_DIRECTIONS) {
      const np = step(cur.p, d);
      if (!inBounds(np) || blocked.has(key(np))) continue;
      const g = cur.g + 1;
      if (g >= (bestG.get(key(np)) ?? Infinity)) continue;
      bestG.set(key(np), g);
      open.push({ p: np, g, f: g + distance(np, goal), parent: cur });
    }
  }
  return null;
}

// A*: follow the shortest safe path to the food.
export const astar: Strategy = (snake, state) => {
  const head = snake.body[0];
  const path = findPath(head, state.food, blockedCells(state));

  if (path && path.length > 0) {
    const next = path[0];
    const dir = ALL_DIRECTIONS.find((d) => samePoint(step(head, d), next));
    if (dir && dir !== OPPOSITE[snake.direction]) return dir;
  }
  return greedy(snake, state); // no route: just try to survive
};