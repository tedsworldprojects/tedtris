
import { type Board, type Piece, type Shape } from './types';
import { COLS, ROWS, SHAPES } from './constants';

export const createEmptyBoard = (): Board => Array.from({ length: ROWS }, () => Array(COLS).fill(0));

export const getRandomPiece = (): Piece => {
  const rand = Math.floor(Math.random() * SHAPES.length);
  const shape = SHAPES[rand];
  const colorIndex = rand + 1;
  return {
    x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
    y: 0,
    shape,
    colorIndex,
  };
};

export const isValidMove = (piece: Piece, board: Board): boolean => {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x] > 0) {
        const newX = piece.x + x;
        const newY = piece.y + y;
        if (newX < 0 || newX >= COLS || newY >= ROWS || (newY >= 0 && board[newY][newX] > 0)) {
          return false;
        }
      }
    }
  }
  return true;
};
