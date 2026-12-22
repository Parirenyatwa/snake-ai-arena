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