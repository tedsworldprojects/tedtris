# TEDTRIS

A modern, responsive Tetris game built with React, TypeScript, and Tailwind CSS. This project is a self-contained, single-file web application designed for high playability on both desktop and mobile devices.

## Features

- **Classic Tetris Gameplay**: Enjoy the timeless mechanics of piece movement, rotation, and line clearing.
- **Modern Dark-Mode UI**: A sleek, dark aesthetic with vibrant cyan and orange accents for a polished look.
- **Fully Responsive Design**: The layout seamlessly adapts to any screen size, from large desktop monitors to mobile phones.
- **Hold Piece Mechanic**: Strategically save a piece for later use with the hold function.
- **Ghost Piece**: A translucent "ghost" outline shows exactly where your current piece will land.
- **Hard & Soft Drop**: Choose between slowly guiding your piece down (soft drop) or instantly slamming it into place (hard drop) for bonus points.
- **Dynamic Scoring & Leveling**: The game speeds up and becomes more challenging for every 10 lines you clear.
- **Custom Modals**: Stylish, non-blocking modals for the Welcome screen, Pause menu, and Game Over summary.
- **Optimized for Performance**: Built with vanilla JavaScript logic and React for a smooth and efficient gameplay experience.

## Tech Stack

- **Framework**: React
- **Language**: TypeScript
- **Styling**: Tailwind CSS (via CDN)
- **Game Logic**: Vanilla JavaScript (integrated within React components)

## Controls

TEDTRIS supports a full range of inputs for both keyboard and touchscreen users.

### Keyboard Controls

| Key           | Action                    |
|---------------|---------------------------|
| `←` `→`       | Move Piece Left / Right   |
| `↓`           | Soft Drop                 |
| `↑` / `X`     | Rotate Clockwise          |
| `Z`           | Rotate Counter-Clockwise  |
| `Spacebar`    | Hard Drop                 |
| `C`           | Hold Piece                |
| `P`           | Pause / Resume Game       |
| `I`           | Show Instructions         |


### Touch Controls (Mobile)

The game uses an intuitive gesture-based system on touch devices.

| Gesture          | Action                  |
|------------------|-------------------------|
| Tap              | Rotate Piece Clockwise  |
| Swipe Left/Right | Move Piece              |
| Drag Down        | Soft Drop               |
| Flick Down       | Hard Drop               |
| Swipe Up         | Hold Piece              |

## Game Mechanics

### Scoring

Points are awarded based on the number of lines cleared at once and the type of drop used.

| Action         | Points Awarded              |
|----------------|-----------------------------|
| Soft Drop      | 1 point per row             |
| Hard Drop      | 2 points per row dropped    |
| Single (1 line)| 100 points * (level + 1)    |
| Double (2 lines)| 300 points * (level + 1)    |
| Triple (3 lines)| 500 points * (level + 1)    |
| TETRIS (4 lines)| 800 points * (level + 1)    |

### Leveling Up

The game's difficulty increases as you play.
- For every **10 lines** cleared, the game level increases by one.
- Each level increase reduces the automatic drop interval, making the pieces fall faster.

---

© 2025 TEDS WORLD PROJECTS Tedtris v1.0