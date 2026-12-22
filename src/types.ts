export type Point = { x: number; y: number };
export type Direction = "up" | "down" | "left" | "right";

export const COLS = 20;
export const ROWS = 20;

export const DIRS: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export const ALL_DIRECTIONS: Direction[] = ["up", "down", "left", "right"];

export interface Snake {
  name: string;
  body: Point[]; // body[0] is the head
  direction: Direction;
  alive: boolean;
  score: number;
  color: string;
  headColor: string;
  strategy?: Strategy; // human players have none
}

export interface GameState {
  snakes: Snake[];
  food: Point;
}

// An AI "brain": looks at the game and picks a direction.
export type Strategy = (snake: Snake, state: GameState) => Direction;

export const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

export const inBounds = (p: Point) =>
  p.x >= 0 && p.x < COLS && p.y >= 0 && p.y < ROWS;

export const step = (p: Point, d: Direction): Point => ({
  x: p.x + DIRS[d].x,
  y: p.y + DIRS[d].y,
});

export const distance = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);