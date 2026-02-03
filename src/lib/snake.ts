export type Direction = "up" | "down" | "left" | "right";

export type Point = {
  x: number;
  y: number;
};

export type GameStatus = "ready" | "running" | "paused" | "gameover";

export type GameState = {
  gridSize: number;
  snake: Point[];
  direction: Direction;
  nextDirection: Direction;
  food: Point;
  score: number;
  status: GameStatus;
};

export type Rng = () => number;

export const DEFAULT_GRID_SIZE = 20;

const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(
  gridSize: number = DEFAULT_GRID_SIZE,
  rng: Rng = Math.random
): GameState {
  const mid = Math.floor(gridSize / 2);
  const snake: Point[] = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];
  const direction: Direction = "right";
  const food = placeFood(gridSize, snake, rng);

  return {
    gridSize,
    snake,
    direction,
    nextDirection: direction,
    food,
    score: 0,
    status: "ready",
  };
}

export function createSeededRng(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function setDirection(state: GameState, next: Direction): GameState {
  if (OPPOSITE[state.direction] === next) {
    return state;
  }

  return {
    ...state,
    nextDirection: next,
  };
}

export function togglePause(state: GameState): GameState {
  if (state.status === "running") {
    return { ...state, status: "paused" };
  }
  if (state.status === "paused") {
    return { ...state, status: "running" };
  }
  if (state.status === "ready") {
    return { ...state, status: "running" };
  }
  return state;
}

export function stepGame(state: GameState, rng: Rng = Math.random): GameState {
  if (state.status !== "running") {
    return state;
  }

  const direction = state.nextDirection;
  const head = state.snake[0];
  const nextHead = movePoint(head, direction);

  if (
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y >= state.gridSize
  ) {
    return { ...state, direction, status: "gameover" };
  }

  const willEat = pointsEqual(nextHead, state.food);
  const bodyToCheck = willEat
    ? state.snake
    : state.snake.slice(0, state.snake.length - 1);

  if (bodyToCheck.some((segment) => pointsEqual(segment, nextHead))) {
    return { ...state, direction, status: "gameover" };
  }

  const nextSnake = willEat
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, state.snake.length - 1)];

  if (willEat && nextSnake.length >= state.gridSize * state.gridSize) {
    return {
      ...state,
      direction,
      snake: nextSnake,
      score: state.score + 1,
      status: "gameover",
    };
  }

  const nextFood = willEat
    ? placeFood(state.gridSize, nextSnake, rng)
    : state.food;

  return {
    ...state,
    direction,
    snake: nextSnake,
    food: nextFood,
    score: willEat ? state.score + 1 : state.score,
  };
}

export function placeFood(
  gridSize: number,
  snake: Point[],
  rng: Rng = Math.random
): Point {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const openCells: Point[] = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        openCells.push({ x, y });
      }
    }
  }

  const pickIndex = Math.floor(rng() * openCells.length);
  return openCells[pickIndex] ?? { x: 0, y: 0 };
}

function movePoint(point: Point, direction: Direction): Point {
  switch (direction) {
    case "up":
      return { x: point.x, y: point.y - 1 };
    case "down":
      return { x: point.x, y: point.y + 1 };
    case "left":
      return { x: point.x - 1, y: point.y };
    case "right":
      return { x: point.x + 1, y: point.y };
  }
}

function pointsEqual(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}
