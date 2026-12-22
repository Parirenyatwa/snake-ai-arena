import "./style.css";

type Point = { x: number; y: number };
type Direction = "up" | "down" | "left" | "right";

const CELL = 20;
const COLS = 20;
const ROWS = 20;
const TICK_MS = 120;

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const scoreEl = document.getElementById("score")!;

const DIRS: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const KEYMAP: Record<string, Direction> = {
  ArrowUp: "up", w: "up",
  ArrowDown: "down", s: "down",
  ArrowLeft: "left", a: "left",
  ArrowRight: "right", d: "right",
};

let snake: Point[];
let direction: Direction;
let nextDirection: Direction;
let food: Point;
let score: number;
let gameOver: boolean;

const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

function placeFood() {
  while (true) {
    const p = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
    if (!snake.some((s) => samePoint(s, p))) {
      food = p;
      return;
    }
  }
}

function reset() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = "right";
  nextDirection = "right";
  score = 0;
  gameOver = false;
  scoreEl.textContent = "Score: 0";
  placeFood();
}

function update() {
  if (gameOver) return;
  direction = nextDirection;

  const head = snake[0];
  const d = DIRS[direction];
  const newHead = { x: head.x + d.x, y: head.y + d.y };

  const hitWall =
    newHead.x < 0 || newHead.x >= COLS || newHead.y < 0 || newHead.y >= ROWS;
  const ate = samePoint(newHead, food);
  const body = ate ? snake : snake.slice(0, -1); // tail moves away if no food eaten
  const hitSelf = body.some((p) => samePoint(p, newHead));

  if (hitWall || hitSelf) {
    gameOver = true;
    return;
  }

  snake.unshift(newHead);
  if (ate) {
    score++;
    scoreEl.textContent = `Score: ${score}`;
    placeFood();
  } else {
    snake.pop();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#e74c3c";
  ctx.fillRect(food.x * CELL, food.y * CELL, CELL - 2, CELL - 2);

  snake.forEach((p, i) => {
    ctx.fillStyle = i === 0 ? "#7CFC9A" : "#2ecc71";
    ctx.fillRect(p.x * CELL, p.y * CELL, CELL - 2, CELL - 2);
  });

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
    if (dir !== OPPOSITE[direction]) nextDirection = dir;
  } else if (gameOver && (e.key === "Enter" || e.key === " ")) {
    reset();
  }
});

reset();
setInterval(() => {
  update();
  draw();
}, TICK_MS);