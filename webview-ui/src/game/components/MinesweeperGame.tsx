import { useEffect, useState } from 'react';

import type { TaskStepMinesweeper } from '../gameData.js';

interface MinesweeperGameProps {
  step: TaskStepMinesweeper;
  taskId: string;
  onAdvance: (taskId: string) => void;
}

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

// ─── YARDIMCI SES SENTEZLEYİCİ ────────────────────────────────────────────
const playSound = (type: 'laser' | 'coin' | 'hit' | 'explosion' | 'powerup') => {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext?: new () => AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'coin') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'hit') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'explosion') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.exponentialRampToValueAtTime(20, now + 0.3);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (type === 'powerup') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.3);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch {}
};

export function MinesweeperGame({ step, taskId, onAdvance }: MinesweeperGameProps) {
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');
  const [minesLeft, setMinesLeft] = useState(step.mineCount);
  const [revealedCount, setRevealedCount] = useState(0);

  const initGrid = () => {
    let newGrid: Cell[][] = [];
    for (let r = 0; r < step.gridRows; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < step.gridCols; c++) {
        row.push({
          row: r,
          col: c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0,
        });
      }
      newGrid.push(row);
    }

    // Place mines
    let placed = 0;
    while (placed < step.mineCount) {
      const r = Math.floor(Math.random() * step.gridRows);
      const c = Math.floor(Math.random() * step.gridCols);
      if (!newGrid[r][c].isMine) {
        newGrid[r][c].isMine = true;
        placed++;
      }
    }

    // Calculate neighbors
    for (let r = 0; r < step.gridRows; r++) {
      for (let c = 0; c < step.gridCols; c++) {
        if (!newGrid[r][c].isMine) {
          let count = 0;
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              if (r + i >= 0 && r + i < step.gridRows && c + j >= 0 && c + j < step.gridCols) {
                if (newGrid[r + i][c + j].isMine) count++;
              }
            }
          }
          newGrid[r][c].neighborMines = count;
        }
      }
    }
    
    setGrid(newGrid);
    setGameState('playing');
    setMinesLeft(step.mineCount);
    setRevealedCount(0);
  };

  useEffect(() => {
    initGrid();
  }, [step]);

  const revealCell = (r: number, c: number) => {
    if (gameState !== 'playing' || grid[r][c].isRevealed || grid[r][c].isFlagged) return;

    let newGrid = [...grid.map(row => [...row])];
    
    if (newGrid[r][c].isMine) {
      // Game Over
      newGrid[r][c].isRevealed = true;
      playSound('explosion');
      setGrid(newGrid);
      setGameState('fail');
      return;
    }

    // Flood fill to reveal 0-neighbor cells
    let toReveal = [{ r, c }];
    let countRevealed = 0;
    playSound('coin');

    while (toReveal.length > 0) {
      const current = toReveal.pop()!;
      const cell = newGrid[current.r][current.c];
      
      if (!cell.isRevealed && !cell.isFlagged) {
        cell.isRevealed = true;
        countRevealed++;
        
        if (cell.neighborMines === 0) {
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              const nr = current.r + i;
              const nc = current.c + j;
              if (nr >= 0 && nr < step.gridRows && nc >= 0 && nc < step.gridCols) {
                if (!newGrid[nr][nc].isRevealed) {
                  toReveal.push({ r: nr, c: nc });
                }
              }
            }
          }
        }
      }
    }

    setGrid(newGrid);
    
    const totalSafeCells = (step.gridRows * step.gridCols) - step.mineCount;
    if (revealedCount + countRevealed === totalSafeCells) {
      playSound('powerup');
      setGameState('win');
    } else {
      setRevealedCount(prev => prev + countRevealed);
    }
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault(); // Prevent context menu
    if (gameState !== 'playing' || grid[r][c].isRevealed) return;

    playSound('hit');
    let newGrid = [...grid.map(row => [...row])];
    const cell = newGrid[r][c];
    
    if (cell.isFlagged) {
      cell.isFlagged = false;
      setMinesLeft(prev => prev + 1);
    } else {
      if (minesLeft > 0) {
        cell.isFlagged = true;
        setMinesLeft(prev => prev - 1);
      }
    }
    setGrid(newGrid);
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🎉 Process Optimized!</p>
        <p className="pc-feedback-note">You found every safe step and cleared the bottlenecks.</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  if (gameState === 'fail') {
    return (
      <div className="pc-feedback pc-feedback-wrong text-center py-10">
        <p className="pc-feedback-title">💀 You Hit a Bottleneck!</p>
        <p className="pc-feedback-text">{step.explanation}</p>
        <button className="pc-retry-btn mt-6" onClick={initGrid}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">💣 Clean the Old Process</span>
        <div className="game-stats">
          <span className="game-stat-item">Flags/Bottlenecks: <span className="text-red-500 font-bold">{minesLeft}</span></span>
        </div>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        {step.question}
      </p>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div 
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${step.gridCols}, minmax(0, 1fr))`,
            gap: '4px',
            background: '#1e293b',
            padding: '8px',
            border: '2px solid #334155',
            borderRadius: '4px'
          }}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => {
              let bg = '#334155';
              let content = '';
              let cursor = 'pointer';

              if (cell.isRevealed) {
                bg = '#0f172a';
                cursor = 'default';
                if (cell.isMine) {
                  bg = '#ef4444';
                  content = '💣';
                } else if (cell.neighborMines > 0) {
                  content = cell.neighborMines.toString();
                }
              } else if (cell.isFlagged) {
                content = '🚩';
              }

              return (
                <div
                  key={`${r}-${c}`}
                  onClick={() => revealCell(r, c)}
                  onContextMenu={(e) => toggleFlag(e, r, c)}
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: bg,
                    border: cell.isRevealed ? '1px solid #1e293b' : '2px outset #475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    cursor: cursor,
                    color: cell.neighborMines === 1 ? '#3b82f6' : 
                           cell.neighborMines === 2 ? '#10b981' : 
                           cell.neighborMines === 3 ? '#ef4444' : 
                           cell.neighborMines > 3 ? '#8b5cf6' : '#fff',
                    userSelect: 'none'
                  }}
                >
                  {content}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
