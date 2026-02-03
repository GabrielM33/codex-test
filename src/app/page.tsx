"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactElement } from "react";
import styles from "./page.module.css";
import {
  createInitialState,
  setDirection,
  stepGame,
  togglePause,
  createSeededRng,
  DEFAULT_GRID_SIZE,
  Direction,
} from "@/lib/snake";

const TICK_MS = 140;

const STATUS_LABELS: Record<string, string> = {
  ready: "Ready",
  running: "Running",
  paused: "Paused",
  gameover: "Game Over",
};

export default function Home() {
  const [state, setState] = useState(() =>
    createInitialState(DEFAULT_GRID_SIZE, createSeededRng(7))
  );

  const handleRestart = useCallback(() => {
    setState(createInitialState());
  }, []);

  const handleToggle = useCallback(() => {
    setState((prev) => togglePause(prev));
  }, []);

  const handleDirection = useCallback((direction: Direction) => {
    setState((prev) => setDirection(prev, direction));
  }, []);

  useEffect(() => {
    if (state.status !== "running") {
      return;
    }

    const id = window.setInterval(() => {
      setState((prev) => stepGame(prev));
    }, TICK_MS);

    return () => window.clearInterval(id);
  }, [state.status]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      switch (event.key) {
        case "ArrowUp":
        case "w":
        case "W":
          event.preventDefault();
          handleDirection("up");
          break;
        case "ArrowDown":
        case "s":
        case "S":
          event.preventDefault();
          handleDirection("down");
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          event.preventDefault();
          handleDirection("left");
          break;
        case "ArrowRight":
        case "d":
        case "D":
          event.preventDefault();
          handleDirection("right");
          break;
        case " ":
          event.preventDefault();
          handleToggle();
          break;
        case "r":
        case "R":
          event.preventDefault();
          handleRestart();
          break;
        default:
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDirection, handleRestart, handleToggle]);

  const cellCount = state.gridSize * state.gridSize;
  const snakeSet = useMemo(() => {
    return new Set(state.snake.map((segment) => `${segment.x},${segment.y}`));
  }, [state.snake]);
  const headKey = `${state.snake[0].x},${state.snake[0].y}`;
  const foodKey = `${state.food.x},${state.food.y}`;

  const cells = useMemo(() => {
    const items: ReactElement[] = [];
    for (let i = 0; i < cellCount; i += 1) {
      const x = i % state.gridSize;
      const y = Math.floor(i / state.gridSize);
      const key = `${x},${y}`;
      const isSnake = snakeSet.has(key);
      const isHead = key === headKey;
      const isFood = key === foodKey;

      items.push(
        <div
          key={key}
          className={`${styles.cell} ${
            isHead
              ? styles.cellHead
              : isSnake
              ? styles.cellSnake
              : isFood
              ? styles.cellFood
              : ""
          }`}
        />
      );
    }
    return items;
  }, [cellCount, foodKey, headKey, snakeSet, state.gridSize]);

  const toggleLabel =
    state.status === "running"
      ? "Pause"
      : state.status === "paused"
      ? "Resume"
      : "Start";

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <h1>Snake</h1>
            <div className={styles.score}>Score: {state.score}</div>
          </div>
          <div className={styles.status}>
            Status: {STATUS_LABELS[state.status]}
          </div>
        </header>

        <section className={styles.gameArea}>
          <div className={styles.boardWrap}>
            <div
              className={styles.board}
              style={{
                gridTemplateColumns: `repeat(${state.gridSize}, var(--cell-size))`,
              }}
            >
              {cells}
            </div>
          </div>

          <aside className={styles.sidebar}>
            <div className={styles.controls}>
              <button
                className={`${styles.button} ${styles.buttonPrimary}`}
                onClick={handleToggle}
              >
                {toggleLabel}
              </button>
              <button className={styles.button} onClick={handleRestart}>
                Restart
              </button>
            </div>

            <div className={styles.dpad}>
              <button
                className={styles.up}
                onClick={() => handleDirection("up")}
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                className={styles.left}
                onClick={() => handleDirection("left")}
                aria-label="Move left"
              >
                ←
              </button>
              <button
                className={styles.right}
                onClick={() => handleDirection("right")}
                aria-label="Move right"
              >
                →
              </button>
              <button
                className={styles.down}
                onClick={() => handleDirection("down")}
                aria-label="Move down"
              >
                ↓
              </button>
            </div>

            <div className={styles.help}>
              Controls: Arrow keys or WASD to move. Space toggles pause. R
              restarts.
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
