import { type Shape } from './types';

export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 30;

export const COLORS = [
  null, // 0 is empty
  '#00E5FF', // I - Vivid Cyan
  '#FFD700', // O - Gold
  '#F92672', // T - Hot Pink
  '#FF9900', // L - Bright Orange
  '#6600FF', // J - Electric Indigo
  '#A6E22E', // S - Lime Green
  '#FF3333', // Z - Bright Red
];

export const SHAPES: Shape[] = [
  // I
  [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],
  // O
  [[2,2], [2,2]],
  // T
  [[0,3,0], [3,3,3], [0,0,0]],
  // L
  [[0,0,4], [4,4,4], [0,0,0]],
  // J
  [[5,0,0], [5,5,5], [0,0,0]],
  // S
  [[0,6,6], [6,6,0], [0,0,0]],
  // Z
  [[7,7,0], [0,7,7], [0,0,0]],
];

export const KEY = {
  LEFT: 'ArrowLeft',
  RIGHT: 'ArrowRight',
  DOWN: 'ArrowDown',
  UP: 'ArrowUp',
  SPACE: ' ',
  C: 'c',
  X: 'x',
  Z: 'z',
  P: 'p',
};

export const POINTS = {
  SINGLE: 100,
  DOUBLE: 300,
  TRIPLE: 500,
  TETRIS: 800,
  SOFT_DROP: 1,
  HARD_DROP: 2,
};

export const LEVEL_UP_LINES = 10;