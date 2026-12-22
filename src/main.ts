import "./style.css";
import { COLS, ROWS, OPPOSITE, inBounds, samePoint, step } from "./types";
import type { Direction, GameState, Point, Snake } from "./types";
import { greedy, astar } from "./ai";

const CELL = 20;
const TICK_MS = 120;

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const scoreEl = document.getElementById("score")!;

const KEYMAP: Record<string, Direction> = {
  ArrowUp: "up", w: "up",
  ArrowDown: "down", s: "down",
  ArrowLeft: "left", a: "left",
  ArrowRight: "right", d: "right",
};

let state: GameState;
let player: Snake;
let playerNext: Direction;
let gameOver = false;

function placeFood() {
  while (true) {
    const p: Point = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
    const taken = state.snakes.some((s) =>
      s.body.some((seg) => samePoint(seg, p))
    );
    if (!taken) {
      state.food = p;
      return;
    }
  }
}

function updateScore() {
  scoreEl.textContent = state.snakes
    .map((s) => `${s.name}: ${s.score}${s.alive ? "" : " (out)"}`)
    .join("   |   ");
}

function reset() {
  player = {
    name: "You",
    body: [
      { x: 10, y: 15 },
      { x: 9, y: 15 },
      { x: 8, y: 15 },
    ],
    direction: "right",
    alive: true,
    score: 0,
    color: "#2ecc71",
    headColor: "#7CFC9A",
  };

  const greedyBot: Snake = {
    name: "Greedy",
    body: [
      { x: 10, y: 4 },
      { x: 11, y: 4 },
      { x: 12, y: 4 },
    ],
    direction: "left",
    alive: true,
    score: 0,
    color: "#3498db",
    headColor: "#85c1f0",
    strategy: greedy,
  };

  const astarBot: Snake = {
    name: "A*",
    body: [
      { x: 15, y: 10 },
      { x: 16, y: 10 },
      { x: 17, y: 10 },
    ],
    direction: "left",
    alive: true,
    score: 0,
    color: "#e67e22",
    headColor: "#f5b041",
    strategy: astar,
  };

  state = { snakes: [player, greedyBot, astarBot], food: { x: 0, y: 0 } };
  playerNext = "right";
  gameOver = false;
  placeFood();
  updateScore();
}

function update() {
  if (gameOver) return;

  const alive = state.snakes.filter((s) => s.alive);

  // 1. Everyone picks a direction.
  player.direction = playerNext;
  for (const s of alive) {
    if (s.strategy) s.direction = s.strategy(s, state);
  }

  // 2. Work out where each head will land.
  const heads = new Map<Snake, Point>();
  for (const s of alive) heads.set(s, step(s.body[0], s.direction));

  // 3. Who reaches the food?
  const eating = new Set<Snake>();
  for (const s of alive) {
    if (samePoint(heads.get(s)!, state.food)) eating.add(s);
  }

  // 4. Who dies? (wall, any body, or head-on collision)
  const dead = new Set<Snake>();
  for (const s of alive) {
    const head = heads.get(s)!;
    if (!inBounds(head)) {
      dead.add(s);
      continue;
    }
    for (const other of alive) {
      // A tail moves out of the way unless that snake is eating.
      const body = eating.has(other) ? other.body : other.body.slice(0, -1);
      if (body.some((seg) => samePoint(seg, head))) dead.add(s);
      if (other !== s && samePoint(heads.get(other)!, head)) dead.add(s);
    }
  }

  // 5. Move the survivors.
  let foodEaten = false;
  for (const s of alive) {
    if (dead.has(s)) {
      s.alive = false;
      continue;
    }
    s.body.unshift(heads.get(s)!);
    if (eating.has(s)) {
      s.score++;
      foodEaten = true;
    } else {
      s.body.pop();
    }
  }

  if (foodEaten) placeFood();
  if (!player.alive) gameOver = true;
  updateScore();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#e74c3c";
  ctx.fillRect(state.food.x * CELL, state.food.y * CELL, CELL - 2, CELL - 2);

  for (const s of state.snakes) {
    if (!s.alive) continue;
    s.body.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? s.headColor : s.color;
      ctx.fillRect(p.x * CELL, p.y * CELL, CELL - 2, CELL - 2);
    });
  }

  if (gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = "24px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Game over", canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = "14px system-ui";
    ctx.fillText("Press Enter to restart", canvas.width / 2, canvas.height / 2 + 20);
  }
}

window.addEventListener("keydown", (e) => {
  const dir = KEYMAP[e.key];
  if (dir) {
    e.preventDefault();
    if (dir !== OPPOSITE[player.direction]) playerNext = dir;
  } else if (gameOver && (e.key === "Enter" || e.key === " ")) {
    reset();
  }
});

reset();
setInterval(() => {
  update();
  draw();
}, TICK_MS);