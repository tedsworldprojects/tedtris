import React, { useState, useEffect, useCallback, useRef } from 'react';
import { type Player, type Piece, type Board, GameState } from './types';
import { COLS, ROWS, BLOCK_SIZE, COLORS, SHAPES, KEY, POINTS, LEVEL_UP_LINES } from './constants';
import { createEmptyBoard, getRandomPiece, isValidMove } from './utils';

// Helper function to create a deep copy of the board or piece
const deepClone = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

// --- Sub-Components defined outside the main component ---

interface PiecePreviewProps {
  title: string;
  piece: Piece | null;
}

const PiecePreview: React.FC<PiecePreviewProps> = ({ title, piece }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = BLOCK_SIZE * 4;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // FIX: Clear the canvas completely before any drawing.
    ctx.clearRect(0, 0, size, size);

    // Draw background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)'; // slate-900 with alpha
    ctx.fillRect(0, 0, size, size);

    if (piece) {
      ctx.fillStyle = COLORS[piece.colorIndex] || '#fff';
      const shape = piece.shape;
      const shapeSize = shape.length;
      const offsetX = (size - shapeSize * BLOCK_SIZE) / 2;
      const offsetY = (size - shapeSize * BLOCK_SIZE) / 2;

      for (let y = 0; y < shapeSize; y++) {
        for (let x = 0; x < shapeSize; x++) {
          if (shape[y][x]) {
            ctx.fillRect(
              offsetX + x * BLOCK_SIZE,
              offsetY + y * BLOCK_SIZE,
              BLOCK_SIZE,
              BLOCK_SIZE
            );
          }
        }
      }
    }
  }, [piece, size]);

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-sky-800 p-4 rounded-xl">
      <h3 className="text-md font-bold mb-2 text-slate-300 text-center uppercase tracking-wider">{title}</h3>
      <canvas ref={canvasRef} width={size} height={size} className="rounded-md" />
    </div>
  );
};

interface GameCanvasProps {
    board: Board;
    playerPiece: Piece;
    ghostPiece: Piece;
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: (e: React.TouchEvent) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = React.memo(({ board, playerPiece, ghostPiece, onTouchStart, onTouchMove, onTouchEnd }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasWidth = COLS * BLOCK_SIZE;
  const canvasHeight = ROWS * BLOCK_SIZE;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw board
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillStyle = board[y][x] ? COLORS[board[y][x]]! : 'rgb(31 41 55)'; // gray-800
        ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        if(!board[y][x]){
          ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)'; // slate-600 with alpha
          ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
      }
    }
    
    // Draw ghost piece
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = COLORS[ghostPiece.colorIndex]!;
    ghostPiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value > 0) {
          ctx.fillRect((ghostPiece.x + x) * BLOCK_SIZE, (ghostPiece.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
      });
    });
    ctx.globalAlpha = 1.0;

    // Draw player piece
    ctx.fillStyle = COLORS[playerPiece.colorIndex]!;
    playerPiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value > 0) {
          ctx.fillRect((playerPiece.x + x) * BLOCK_SIZE, (playerPiece.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
      });
    });

  }, [board, playerPiece, ghostPiece, canvasWidth, canvasHeight]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      className="border-2 border-sky-500 rounded-lg shadow-lg shadow-sky-500/30"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    />
  );
});

interface ModalProps {
  title?: React.ReactNode;
  children: React.ReactNode;
}
const Modal: React.FC<ModalProps> = ({ title, children }) => (
  <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-md flex items-center justify-center z-50 p-4">
    <div className="bg-slate-800/80 border-2 border-sky-500 rounded-xl p-8 text-center shadow-2xl shadow-sky-500/20 max-w-sm w-full animate-fade-in-scale-up">
      {title && <h2 className="text-4xl mb-6 text-sky-400">{title}</h2>}
      {children}
    </div>
  </div>
);

const TEDTRIS_COLORS = [
  '#FF3333', // T - red
  '#FF9900', // E - orange
  '#FFD700', // D - yellow
  '#FF3333', // T - red
  '#A6E22E', // R - green
  '#00E5FF', // I - blue
  '#6600FF', // S - purple
];

const ColoredTitle: React.FC<{ text: string }> = React.memo(({ text }) => {
  return (
    <span className="font-display tracking-wide">
      {text.split('').map((char, index) => (
        <span 
          key={index} 
          style={{ 
            color: TEDTRIS_COLORS[index],
            textShadow: '1px 1px 0 rgba(0,0,0,0.4), 2px 2px 0 rgba(0,0,0,0.4), 3px 3px 0 rgba(0,0,0,0.4)'
          }}
        >
          {char}
        </span>
      ))}
    </span>
  );
});

const TitleDecorator: React.FC = React.memo(() => {
  const SQUARES_COUNT = 9;
  // Memoize the random colors so they don't change on every re-render
  const colors = React.useMemo(() => {
    const availableColors = COLORS.slice(1).filter(c => c !== null) as string[];
    return Array.from({ length: SQUARES_COUNT }, () =>
      availableColors[Math.floor(Math.random() * availableColors.length)]
    );
  }, []);

  return (
    <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
      {colors.map((color, i) => (
        <div
          key={i}
          className="w-3 h-3 sm:w-4 sm:h-4 rounded-sm shadow-md"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
});

const ControlRow: React.FC<{ control: React.ReactNode; action: string; }> = ({ control, action }) => (
  <div className="flex items-center justify-between py-1 border-b border-slate-700 last:border-b-0">
    <span className="font-bold text-white text-md">{control}</span>
    <span className="text-slate-300 text-md">{action}</span>
  </div>
);


// --- Main App Component ---

const App: React.FC = () => {
  const [player, setPlayer] = useState<Player>(() => ({
    piece: getRandomPiece(),
    nextPiece: getRandomPiece(),
    holdPiece: null,
    board: createEmptyBoard(),
    score: 0,
    lines: 0,
    level: 0,
  }));
  const [gameState, setGameState] = useState<GameState>(GameState.Welcome);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [canHold, setCanHold] = useState(true);
  const [highScore, setHighScore] = useState(0);

  const gameLoopRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const touchLastPosRef = useRef<{ x: number; y: number } | null>(null);
  const instructionsPausedRef = useRef(false);
  const gameStateBeforeConfirmRef = useRef<GameState | null>(null);


  useEffect(() => {
    const savedHighScore = localStorage.getItem('tedtris-highscore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10) || 0);
    }
  }, []);
  
  useEffect(() => {
    if (gameState === GameState.GameOver && player.score > highScore) {
      setHighScore(player.score);
      localStorage.setItem('tedtris-highscore', String(player.score));
    }
  }, [gameState, player.score, highScore]);

  const resetPlayer = useCallback(() => {
    setPlayer({
      piece: getRandomPiece(),
      nextPiece: getRandomPiece(),
      holdPiece: null,
      board: createEmptyBoard(),
      score: 0,
      lines: 0,
      level: 0,
    });
    setCanHold(true);
  }, []);
  
  const startGame = useCallback(() => {
    resetPlayer();
    setGameState(GameState.Playing);
  }, [resetPlayer]);

  const rotate = useCallback((piece: Piece): Piece => {
    const clonedPiece = deepClone(piece);
    const matrix = clonedPiece.shape;
    // Transpose + reverse rows = rotate
    const N = matrix.length - 1;
    const result = matrix.map((row, i) =>
      row.map((val, j) => matrix[N - j][i])
    );
    clonedPiece.shape = result;
    return clonedPiece;
  }, []);
  
  const handleRotation = useCallback((clockwise: boolean = true) => {
    if (gameState !== GameState.Playing) return;
    
    setPlayer(prev => {
        const clonedPiece = deepClone(prev.piece);
        // For counter-clockwise, rotate three times clockwise
        const rotated = clockwise ? rotate(clonedPiece) : rotate(rotate(rotate(clonedPiece)));

        // Wall kick logic
        let pos = 0;
        if (isValidMove(rotated, prev.board)) {
            return { ...prev, piece: rotated };
        }
        // Try to move right
        rotated.x++;
        if (isValidMove(rotated, prev.board)) return { ...prev, piece: rotated };
        
        // Try to move left
        rotated.x -= 2;
        if (isValidMove(rotated, prev.board)) return { ...prev, piece: rotated };
        
        rotated.x++; // reset x
        
        return prev; // No valid rotation found
    });
  }, [gameState, rotate]);


  const playerMove = useCallback((dx: number, dy: number) => {
    if (gameState !== GameState.Playing) return false;
    let moved = false;
    setPlayer(prev => {
      const newPiece = { ...prev.piece, x: prev.piece.x + dx, y: prev.piece.y + dy };
      if (isValidMove(newPiece, prev.board)) {
        moved = true;
        return { ...prev, piece: newPiece, score: dy > 0 ? prev.score + POINTS.SOFT_DROP : prev.score };
      }
      return prev;
    });
    return moved;
  }, [gameState]);

  const hardDrop = useCallback(() => {
    if (gameState !== GameState.Playing) return;

    setPlayer(prev => {
      let newPiece = deepClone(prev.piece);
      let distance = 0;
      while (isValidMove(newPiece, prev.board)) {
        newPiece.y++;
        distance++;
      }
      newPiece.y--;
      distance--;

      // Lock piece and handle next turn
      const newBoard = deepClone(prev.board);
      newPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value > 0) {
            const boardY = newPiece.y + y;
            const boardX = newPiece.x + x;
            if (boardY >= 0) {
              newBoard[boardY][boardX] = newPiece.colorIndex;
            }
          }
        });
      });
      
      let linesCleared = 0;
      for (let y = newBoard.length - 1; y >= 0; y--) {
        if (newBoard[y].every(cell => cell > 0)) {
          linesCleared++;
          newBoard.splice(y, 1);
          newBoard.unshift(Array(COLS).fill(0));
          y++; // re-check the same row index
        }
      }

      let scoreToAdd = distance * POINTS.HARD_DROP;
      if (linesCleared > 0) {
        const linePoints = [0, POINTS.SINGLE, POINTS.DOUBLE, POINTS.TRIPLE, POINTS.TETRIS];
        scoreToAdd += linePoints[linesCleared] * (prev.level + 1);
      }
      
      const newLines = prev.lines + linesCleared;
      const newLevel = Math.floor(newLines / LEVEL_UP_LINES);
      
      const nextPiece = prev.nextPiece;
      const newNextPiece = getRandomPiece();

      if(!isValidMove(nextPiece, newBoard)) {
        setGameState(GameState.GameOver);
        return {...prev, board: newBoard, score: prev.score + scoreToAdd, lines: newLines, level: newLevel};
      }
      
      setCanHold(true);
      return {
        ...prev,
        board: newBoard,
        piece: nextPiece,
        nextPiece: newNextPiece,
        score: prev.score + scoreToAdd,
        lines: newLines,
        level: newLevel,
      };
    });
  }, [gameState]);

  const drop = useCallback(() => {
    setPlayer(prev => {
        const newPiece = { ...prev.piece, y: prev.piece.y + 1 };
        if (isValidMove(newPiece, prev.board)) {
            return { ...prev, piece: newPiece, score: prev.score + POINTS.SOFT_DROP };
        } else {
            // Lock piece and handle next turn
            const newBoard = deepClone(prev.board);
            prev.piece.shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value > 0) {
                        const boardY = prev.piece.y + y;
                        const boardX = prev.piece.x + x;
                        if (boardY >= 0) {
                            newBoard[boardY][boardX] = prev.piece.colorIndex;
                        }
                    }
                });
            });

            let linesCleared = 0;
            for (let y = newBoard.length - 1; y >= 0; y--) {
                if (newBoard[y].every(cell => cell > 0)) {
                    linesCleared++;
                    newBoard.splice(y, 1);
                    newBoard.unshift(Array(COLS).fill(0));
                    y++;
                }
            }

            let scoreToAdd = 0;
            if (linesCleared > 0) {
                const linePoints = [0, POINTS.SINGLE, POINTS.DOUBLE, POINTS.TRIPLE, POINTS.TETRIS];
                scoreToAdd = linePoints[linesCleared] * (prev.level + 1);
            }

            const newLines = prev.lines + linesCleared;
            const newLevel = Math.floor(newLines / LEVEL_UP_LINES);

            const nextPiece = prev.nextPiece;
            const newNextPiece = getRandomPiece();
            
            if(!isValidMove(nextPiece, newBoard)) {
                setGameState(GameState.GameOver);
                return {...prev, board: newBoard, score: prev.score + scoreToAdd, lines: newLines, level: newLevel};
            }

            setCanHold(true);
            return {
                ...prev,
                board: newBoard,
                piece: nextPiece,
                nextPiece: newNextPiece,
                score: prev.score + scoreToAdd,
                lines: newLines,
                level: newLevel,
            };
        }
    });
}, []);


  const handleHold = useCallback(() => {
    if (gameState !== GameState.Playing || !canHold) return;

    setPlayer(prev => {
        const newHoldPiece = prev.piece;
        let newCurrentPiece: Piece;

        if (prev.holdPiece) {
            newCurrentPiece = {
                ...prev.holdPiece,
                x: Math.floor(COLS / 2) - Math.floor(prev.holdPiece.shape[0].length / 2),
                y: 0,
            };
        } else {
            newCurrentPiece = prev.nextPiece;
        }

        if (isValidMove(newCurrentPiece, prev.board)) {
            setCanHold(false);
            return {
                ...prev,
                piece: newCurrentPiece,
                holdPiece: { ...newHoldPiece, shape: SHAPES[newHoldPiece.colorIndex - 1] }, // reset rotation
                nextPiece: prev.holdPiece ? prev.nextPiece : getRandomPiece(),
            };
        }
        return prev;
    });
  }, [gameState, canHold]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();

    if (key === 'i') {
        setShowInstructions(prev => !prev);
        return;
    }

    if (key === KEY.P) { // 'p'
        setGameState(prev => {
            if (prev === GameState.Playing) return GameState.Paused;
            if (prev === GameState.Paused && !showInstructions) return GameState.Playing;
            return prev;
        });
        return;
    }

    if (gameState !== GameState.Playing) return;

    switch (key) {
      case KEY.LEFT.toLowerCase(): playerMove(-1, 0); break;
      case KEY.RIGHT.toLowerCase(): playerMove(1, 0); break;
      case KEY.DOWN.toLowerCase(): drop(); break;
      case KEY.UP.toLowerCase():
      case KEY.X: handleRotation(); break;
      case KEY.Z: handleRotation(false); break;
      case KEY.SPACE: hardDrop(); break;
      case KEY.C: handleHold(); break;
    }
  }, [gameState, showInstructions, playerMove, drop, handleRotation, hardDrop, handleHold]);

  const handleRestartClick = useCallback(() => {
    if (gameState === GameState.Playing || gameState === GameState.Paused) {
        gameStateBeforeConfirmRef.current = gameState;
        setGameState(GameState.Paused);
        setShowRestartConfirm(true);
    }
  }, [gameState]);


  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
  
  useEffect(() => {
    if (gameState === GameState.Playing) {
      const dropInterval = Math.max(100, 800 - player.level * 70); // Starts at 800ms, gets faster
      gameLoopRef.current = window.setInterval(drop, dropInterval);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [gameState, player.level, drop]);

  useEffect(() => {
    if (showInstructions) {
      if (gameState === GameState.Playing) {
        instructionsPausedRef.current = true;
        setGameState(GameState.Paused);
      }
    } else {
      if (instructionsPausedRef.current) {
        setGameState(GameState.Playing);
        instructionsPausedRef.current = false;
      }
    }
  }, [showInstructions, gameState]);

  const ghostPiece = React.useMemo(() => {
    if (gameState !== GameState.Playing) return player.piece;
    let ghost = deepClone(player.piece);
    while (isValidMove(ghost, player.board)) {
      ghost.y++;
    }
    ghost.y--;
    return ghost;
  }, [player.piece, player.board, gameState]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (gameState !== GameState.Playing) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    touchLastPosRef.current = { x: touch.clientX, y: touch.clientY };
  }, [gameState]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (gameState !== GameState.Playing || !touchLastPosRef.current) return;
    e.preventDefault(); // Prevent scrolling while dragging
    const touch = e.touches[0];
    const dx = touch.clientX - touchLastPosRef.current.x;
    const dy = touch.clientY - touchLastPosRef.current.y;

    if (Math.abs(dx) > Math.abs(dy)) { // Horizontal movement is dominant
        if (Math.abs(dx) > BLOCK_SIZE) {
            playerMove(dx > 0 ? 1 : -1, 0);
            touchLastPosRef.current = { x: touch.clientX, y: touch.clientY };
        }
    } else { // Vertical movement is dominant (Soft Drop)
        if (dy > BLOCK_SIZE) {
            drop();
            touchLastPosRef.current = { x: touch.clientX, y: touch.clientY };
        }
    }
  }, [gameState, playerMove, drop]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (gameState !== GameState.Playing || !touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const duration = Date.now() - touchStartRef.current.time;

    const tapThreshold = 20;
    const swipeThreshold = 50;

    // Tap to rotate
    if (Math.abs(dx) < tapThreshold && Math.abs(dy) < tapThreshold) {
      handleRotation();
    }
    // Swipe up to hold
    else if (dy < -swipeThreshold && Math.abs(dy) > Math.abs(dx)) {
        handleHold();
    }
    // Swipe down to hard drop
    else if (dy > swipeThreshold && Math.abs(dy) > Math.abs(dx)) {
        const velocity = dy / duration;
        if (velocity > 0.4) { // It's a flick
            hardDrop();
        }
    }
    
    touchStartRef.current = null;
    touchLastPosRef.current = null;
  }, [gameState, handleRotation, hardDrop, handleHold]);

  const StatBox: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-sky-800 p-4 rounded-xl text-center">
      <p className="text-sm text-slate-300 font-bold uppercase tracking-wider">{label}</p>
      <p className="text-3xl font-bold text-sky-400">{value}</p>
    </div>
  );
  
  return (
    <div className="flex flex-col min-h-screen font-sans bg-gradient-to-br from-indigo-950 to-slate-900">
      <header className="p-4 flex justify-center items-center gap-4 sm:gap-6">
        <button onClick={() => setShowInstructions(true)} aria-label="Show instructions" className="cursor-pointer">
            <TitleDecorator />
        </button>
        <h1 className="text-4xl sm:text-5xl">
            <ColoredTitle text="TEDTRIS" />
        </h1>
        <button 
          onClick={handleRestartClick} 
          aria-label="Restart game" 
          className="cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={gameState !== GameState.Playing && gameState !== GameState.Paused}
        >
            <TitleDecorator />
        </button>
      </header>
      
      <main className="flex-grow flex items-center justify-center p-2 sm:p-4">
        <div className="grid grid-cols-1 lg:grid-cols-[auto,1fr,auto] gap-6 lg:gap-10 items-start">
            <div className="hidden lg:flex flex-col gap-6">
                <PiecePreview title="Hold" piece={player.holdPiece} />
                 <button onClick={handleHold} className="w-full bg-slate-900/60 border border-sky-800 text-sky-400 font-bold rounded-xl py-3 active:bg-sky-500 active:text-white transition-colors duration-150">HOLD (C)</button>
            </div>

            <div className="relative">
                {showInstructions && (
                    <Modal title={<span className="font-display tracking-wide">How to Play</span>}>
                        <div className="text-left text-slate-300 space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                             <div>
                                <h3 className="text-xl text-sky-400 font-display mb-2">Touchscreen</h3>
                                <div className="space-y-1">
                                    <ControlRow control="Tap" action="Rotate Piece" />
                                    <ControlRow control="Swipe Left/Right" action="Move Piece" />
                                    <ControlRow control="Drag Down" action="Soft Drop" />
                                    <ControlRow control="Flick Down" action="Hard Drop" />
                                    <ControlRow control="Swipe Up" action="Hold Piece" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl text-sky-400 font-display mb-2">Keyboard</h3>
                                <div className="space-y-1">
                                    <ControlRow control={<>&larr; &rarr;</>} action="Move Piece" />
                                    <ControlRow control={<>&darr;</>} action="Soft Drop" />
                                    <ControlRow control={<>&uarr; / X</>} action="Rotate Clockwise" />
                                    <ControlRow control="Z" action="Rotate Counter-Clockwise" />
                                    <ControlRow control="Space" action="Hard Drop" />
                                    <ControlRow control="C" action="Hold Piece" />
                                    <ControlRow control="P" action="Pause / Resume" />
                                </div>
                            </div>
                        </div>
                        <button onClick={() => setShowInstructions(false)} className="mt-6 bg-sky-500 text-white font-bold py-2 px-6 rounded-lg text-lg hover:bg-sky-600 transition-colors">Got It!</button>
                    </Modal>
                )}
                {showRestartConfirm && (
                  <Modal title={<span className="font-display tracking-wide">Restart Game</span>}>
                    <p className="text-lg text-slate-300 mb-6">Your current progress will be lost. Are you sure?</p>
                    <div className="flex justify-center gap-4">
                        <button onClick={() => {
                            setShowRestartConfirm(false);
                            if (gameStateBeforeConfirmRef.current === GameState.Playing) {
                                setGameState(GameState.Playing);
                            }
                        }} className="bg-slate-600 text-white font-bold py-2 px-6 rounded-lg text-lg hover:bg-slate-700 transition-colors">
                            Cancel
                        </button>
                        <button onClick={() => {
                            setShowRestartConfirm(false);
                            startGame();
                        }} className="bg-sky-500 text-white font-bold py-2 px-6 rounded-lg text-lg hover:bg-sky-600 transition-colors">
                            Restart
                        </button>
                    </div>
                  </Modal>
                )}
                {gameState === GameState.Welcome && <Modal><button onClick={startGame} className="bg-sky-500 text-white font-bold py-3 px-8 rounded-lg text-xl hover:bg-sky-600 transition-colors">Start Game</button></Modal>}
                {gameState === GameState.GameOver && <Modal title={<span className="font-display tracking-wide">Game Over</span>}><div className="space-y-4 mb-6"><p className="text-lg">Score: <span className="text-sky-400 font-bold">{player.score}</span></p><p className="text-lg">High Score: <span className="text-amber-400 font-bold">{highScore}</span></p><p className="text-lg">Lines: <span className="text-sky-400 font-bold">{player.lines}</span></p></div><button onClick={startGame} className="bg-sky-500 text-white font-bold py-3 px-8 rounded-lg text-xl hover:bg-sky-600 transition-colors">Play Again</button></Modal>}

                <GameCanvas 
                    board={player.board} 
                    playerPiece={player.piece} 
                    ghostPiece={ghostPiece}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                />
            </div>
            
            <div className="flex flex-col gap-6">
                <PiecePreview title="Next" piece={player.nextPiece} />
                <StatBox label="Score" value={player.score} />
                <StatBox label="Lines" value={player.lines} />
                <StatBox label="Level" value={player.level} />
            </div>
        </div>
      </main>
      
      <footer className="text-center p-4 text-slate-400 text-sm">
        <p>&copy; 2025 TEDS WORLD PROJECTS Tedtris v1.0</p>
        <p>
          <a 
            href="https://youtube.com/@tedsworldprojects" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="hover:text-sky-400 transition-colors"
          >
            youtube.com/@tedsworldprojects
          </a>
        </p>
      </footer>
    </div>
  );
};

export default App;