import { useState } from 'react';

import type { TaskStepPipe } from '../gameData.js';

interface PipeGameProps {
  step: TaskStepPipe;
  taskId: string;
  onAdvance: (taskId: string) => void;
}

type PipeType = 'start' | 'end' | 'straight' | 'corner' | 'empty';

interface Cell {
  row: number;
  col: number;
  type: PipeType;
  rotation: number; // 0, 1, 2, 3
}

const playSound = (type: 'laser' | 'coin' | 'hit' | 'explosion' | 'powerup') => {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext?: new () => AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'hit') {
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

// Yönler: 0=Üst, 1=Sağ, 2=Alt, 3=Sol
const getConnections = (type: PipeType, rotation: number): number[] => {
  if (type === 'start') return [1]; // Sadece sağa çıkış
  if (type === 'end') return [0, 3]; // Üstten (0) veya Soldan (3) giriş
  if (type === 'empty') return [];
  if (type === 'straight') return rotation % 2 === 0 ? [1, 3] : [0, 2]; // Yatay veya Dikey
  if (type === 'corner') {
    if (rotation === 0) return [0, 1]; // Üst-Sağ
    if (rotation === 1) return [1, 2]; // Sağ-Alt
    if (rotation === 2) return [2, 3]; // Alt-Sol
    if (rotation === 3) return [3, 0]; // Sol-Üst
  }
  return [];
};

export function PipeGame({ step, taskId, onAdvance }: PipeGameProps) {
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');

  // Basit bir 5x5 harita oluştur. 0,0 Start. 4,4 End.
  const initialGrid: Cell[][] = Array(5).fill(null).map((_, r) => 
    Array(5).fill(null).map((_, c) => {
      if (r === 0 && c === 0) return { row: r, col: c, type: 'start', rotation: 0 };
      if (r === 4 && c === 4) return { row: r, col: c, type: 'end', rotation: 0 };
      // Sabit ve çözülebilir bir yol koyalım, kalanını rastgele yapalım

      let type: PipeType = Math.random() > 0.5 ? 'straight' : 'corner';
      let rotation = Math.floor(Math.random() * 4);
      return { row: r, col: c, type, rotation };
    })
  );
  // Garanti çözüm yolu tipi ayarlama
  initialGrid[0][1] = { row: 0, col: 1, type: 'straight', rotation: 1 };
  initialGrid[0][2] = { row: 0, col: 2, type: 'straight', rotation: 1 };
  initialGrid[0][3] = { row: 0, col: 3, type: 'straight', rotation: 1 };
  initialGrid[0][4] = { row: 0, col: 4, type: 'corner', rotation: 0 }; // Başlangıçta yanlış yön olabilir
  initialGrid[1][4] = { row: 1, col: 4, type: 'straight', rotation: 0 };
  initialGrid[2][4] = { row: 2, col: 4, type: 'straight', rotation: 0 };
  initialGrid[3][4] = { row: 3, col: 4, type: 'straight', rotation: 0 };

  const [grid, setGrid] = useState<Cell[][]>(initialGrid);
  const [flowingCells, setFlowingCells] = useState<Set<string>>(new Set());

  const rotatePipe = (r: number, c: number) => {
    if (gameState !== 'playing') return;
    const cell = grid[r][c];
    if (cell.type === 'start' || cell.type === 'end' || cell.type === 'empty') return;

    playSound('hit');
    const newGrid = [...grid.map(row => [...row])];
    newGrid[r][c] = { ...cell, rotation: (cell.rotation + 1) % 4 };
    setGrid(newGrid);
  };

  const checkFlow = () => {
    const visited = new Set<string>();
    const stack: {r: number, c: number, fromDir: number}[] = [{r: 0, c: 0, fromDir: 3}]; // 3 represents entering start cell
    let reachedEnd = false;

    while (stack.length > 0) {
      const {r, c, fromDir} = stack.pop()!;
      const key = `${r}-${c}`;
      if (visited.has(key)) continue;
      
      const cell = grid[r][c];
      const connections = getConnections(cell.type, cell.rotation);
      
      // Check if we can enter this cell from the 'fromDir' (except start node)
      if (cell.type !== 'start' && !connections.includes((fromDir + 2) % 4)) {
        continue; // Kablo bağlantısı uyuşmuyor
      }

      visited.add(key);

      if (cell.type === 'end') {
        reachedEnd = true;
        break;
      }

      // Bağlı diğer hücrelere git
      for (const dir of connections) {
        if (dir === (fromDir + 2) % 4 && cell.type !== 'start') continue; // Geldiğimiz yöne geri gitme

        let nr = r, nc = c;
        if (dir === 0) nr--;
        if (dir === 1) nc++;
        if (dir === 2) nr++;
        if (dir === 3) nc--;

        if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) {
          stack.push({r: nr, c: nc, fromDir: dir});
        }
      }
    }

    setFlowingCells(visited);

    if (reachedEnd) {
      playSound('powerup');
      setGameState('win');
    } else {
      playSound('explosion');
      setGameState('fail');
    }
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🎉 Data Flow Connected!</p>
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
        <p className="pc-feedback-title">💀 Data Leak!</p>
        <p className="pc-feedback-text">{step.explanation}</p>
        <button className="pc-retry-btn mt-6" onClick={() => {
          setGameState('playing');
          setFlowingCells(new Set());
        }}>
          Fix Pipes
        </button>
      </div>
    );
  }

  const renderPipeShape = (cell: Cell) => {
    const isFlowing = flowingCells.has(`${cell.row}-${cell.col}`);
    const color = isFlowing ? '#3b82f6' : '#64748b'; // Mavi akış, Gri boş

    if (cell.type === 'start') return <div style={{width:'20px', height:'20px', borderRadius:'50%', background:'#10b981', display:'flex', alignItems:'center', justifyContent:'center'}}><span style={{fontSize:'10px'}}>IN</span></div>;
    if (cell.type === 'end') return <div style={{width:'20px', height:'20px', borderRadius:'50%', background:'#ef4444', display:'flex', alignItems:'center', justifyContent:'center'}}><span style={{fontSize:'10px'}}>OUT</span></div>;
    
    if (cell.type === 'straight') {
      const rot = cell.rotation % 2 === 0 ? '0deg' : '90deg';
      return <div style={{width:'30px', height:'10px', background:color, transform:`rotate(${rot})`, borderRadius:'5px'}} />;
    }
    
    if (cell.type === 'corner') {
      const rot = cell.rotation * 90;
      return (
        <div style={{width:'30px', height:'30px', position:'relative', transform:`rotate(${rot}deg)`}}>
          <div style={{position:'absolute', top:0, left:'10px', width:'10px', height:'20px', background:color, borderTopLeftRadius:'5px', borderTopRightRadius:'5px'}} />
          <div style={{position:'absolute', top:'10px', left:'10px', width:'20px', height:'10px', background:color, borderBottomRightRadius:'5px'}} />
        </div>
      );
    }
    return null;
  };

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🚰 Data Flow Diagram (Pipeline)</span>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        {step.question}
      </p>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '2px', background: '#1e293b', padding: '8px', border: '2px solid #334155' }}>
          {grid.map((row) =>
            row.map((cell) => (
              <div
                key={`${cell.row}-${cell.col}`}
                onClick={() => rotatePipe(cell.row, cell.col)}
                style={{
                  width: '50px', height: '50px',
                  background: '#0f172a',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: (cell.type === 'start' || cell.type === 'end') ? 'default' : 'pointer',
                  border: '1px solid #1e293b'
                }}
              >
                {renderPipeShape(cell)}
              </div>
            ))
          )}
        </div>
      </div>

      <button
        className="name-start-btn w-full mt-6 py-3 bg-indigo-700 hover:bg-indigo-600 shadow-pixel"
        onClick={checkFlow}
      >
        💧 Start Flow (Test)
      </button>
    </div>
  );
}
