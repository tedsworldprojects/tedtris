
export type Shape = number[][];
export type Board = number[][];

export interface Piece {
  x: number;
  y: number;
  shape: Shape;
  colorIndex: number;
}

export interface Player {
  piece: Piece;
  nextPiece: Piece;
  holdPiece: Piece | null;
  board: Board;
  score: number;
  lines: number;
  level: number;
}

export enum GameState {
  Welcome,
  Playing,
  Paused,
  GameOver,
}
