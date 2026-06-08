import { useEffect, useMemo, useState } from 'react';

interface SystemTowerGameProps {
  taskId: string;
  onAdvance: (taskId: string) => void;
}

interface TowerBlock {
  name: string;
  isPositive: boolean;
  className: string;
  effectText: string;
  icon: string;
  kind: 'security' | 'database' | 'api' | 'user' | 'performance' | 'backup' | 'bloat' | 'ui' | 'untested';
}

interface StackBlock {
  type: TowerBlock;
  offset: number;
}

const TARGET_HEIGHT = 8;
const TIME_LIMIT = 90;

const BLOCK_TYPES: TowerBlock[] = [
  { name: 'Security Module', isPositive: true, className: 'block-security', effectText: 'Security +25, Stability +5', icon: '🛡️', kind: 'security' },
  { name: 'Database', isPositive: true, className: 'block-database', effectText: 'Satisfaction +15, Stability +10', icon: '🗄️', kind: 'database' },
  { name: 'API Layer', isPositive: true, className: 'block-api', effectText: 'Performance +15, Satisfaction +10', icon: '🔌', kind: 'api' },
  { name: 'User Management', isPositive: true, className: 'block-user', effectText: 'Satisfaction +10, Stability +5', icon: '👥', kind: 'user' },
  { name: 'Performance Module', isPositive: true, className: 'block-performance', effectText: 'Performance +25, Response Time Drops', icon: '⚡', kind: 'performance' },
  { name: 'Backup System', isPositive: true, className: 'block-backup', effectText: 'Stability +10, Crash Checkpoint', icon: '💾', kind: 'backup' },
  { name: 'Unnecessary Feature', isPositive: false, className: 'block-unnecessary', effectText: 'Stability -15, Satisfaction -10, Scope Bloats', icon: '🧱', kind: 'bloat' },
  { name: 'Excessive UI Effects', isPositive: false, className: 'block-ui', effectText: 'Performance -15, Stability -10', icon: '🎨', kind: 'ui' },
  { name: 'Untested Module', isPositive: false, className: 'block-untested', effectText: 'Security -10, Stability -15', icon: '⚠️', kind: 'untested' },
];

function pickBlock() {
  return BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
}

export function SystemTowerGame({ taskId, onAdvance }: SystemTowerGameProps) {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'win' | 'fail' | 'review'>('intro');
  const [playerStack, setPlayerStack] = useState<StackBlock[]>([]);
  const [rivalHeight, setRivalHeight] = useState(0);
  const [currentBlock, setCurrentBlock] = useState<TowerBlock>(() => pickBlock());
  const [blockX, setBlockX] = useState(0);
  const [direction, setDirection] = useState(1);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [stability, setStability] = useState(100);
  const [security, setSecurity] = useState(40);
  const [performance, setPerformance] = useState(40);
  const [satisfaction, setSatisfaction] = useState(50);
  const [effort, setEffort] = useState(0);
  const [message, setMessage] = useState('Build a stable architecture before MegaSoft finishes.');
  const [events, setEvents] = useState<string[]>([]);

  const unnecessaryCount = useMemo(
    () => playerStack.filter((block) => !block.type.isPositive).length,
    [playerStack],
  );
  const integrity = Math.max(0, 100 - unnecessaryCount * 12 - Math.max(0, 50 - stability));

  const reset = () => {
    setPlayerStack([]);
    setRivalHeight(0);
    setCurrentBlock(pickBlock());
    setBlockX(0);
    setDirection(1);
    setTimeLeft(TIME_LIMIT);
    setStability(100);
    setSecurity(40);
    setPerformance(40);
    setSatisfaction(50);
    setEffort(0);
    setEvents([]);
    setMessage('Build a stable architecture before MegaSoft finishes.');
    setGameState('playing');
  };

  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = window.setInterval(() => {
      setBlockX((value) => {
        const next = value + direction * 4;
        if (next > 44) {
          setDirection(-1);
          return 44;
        }
        if (next < -44) {
          setDirection(1);
          return -44;
        }
        return next;
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [direction, gameState]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((value) => {
        if (value <= 1) {
          setGameState('fail');
          setMessage('Time is up. MegaSoft delivered first.');
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = window.setInterval(() => {
      setRivalHeight((height) => {
        const next = Math.min(TARGET_HEIGHT, height + 1);
        if (next >= TARGET_HEIGHT && playerStack.length < TARGET_HEIGHT) {
          setGameState('fail');
          setMessage('MegaSoft completed its architecture first.');
        }
        return next;
      });
    }, 9000);
    return () => window.clearInterval(timer);
  }, [gameState, playerStack.length]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    if (stability <= 0 || satisfaction <= 0) {
      setGameState('fail');
      setMessage('The architecture collapsed because stability or satisfaction reached zero.');
    }
  }, [gameState, satisfaction, stability]);

  const applyPositiveEffect = (block: TowerBlock) => {
    if (block.kind === 'security') setSecurity((value) => Math.min(100, value + 25));
    if (block.kind === 'database') setSatisfaction((value) => Math.min(100, value + 15));
    if (block.kind === 'api') {
      setPerformance((value) => Math.min(100, value + 15));
      setSatisfaction((value) => Math.min(100, value + 10));
    }
    if (block.kind === 'user') setSatisfaction((value) => Math.min(100, value + 10));
    if (block.kind === 'performance') setPerformance((value) => Math.min(100, value + 25));
    if (block.kind === 'backup') setStability((value) => Math.min(100, value + 10));
  };

  const applyNegativeEffect = (block: TowerBlock) => {
    if (block.kind === 'bloat') {
      setStability((value) => Math.max(0, value - 15));
      setSatisfaction((value) => Math.max(0, value - 10));
    }
    if (block.kind === 'ui') {
      setPerformance((value) => Math.max(0, value - 15));
      setStability((value) => Math.max(0, value - 10));
    }
    if (block.kind === 'untested') {
      setSecurity((value) => Math.max(0, value - 10));
      setStability((value) => Math.max(0, value - 15));
    }
  };

  const nextBlock = () => {
    setCurrentBlock(pickBlock());
    setBlockX(0);
    setDirection(1);
  };

  const placeBlock = () => {
    if (gameState !== 'playing') return;
    const offset = Math.round(blockX);
    const absOffset = Math.abs(offset);

    if (absOffset > 36) {
      setStability((value) => Math.max(0, value - 20));
      setMessage('The module missed the tower. Stability took a major hit.');
      setEvents((prev) => [`Bad placement: ${currentBlock.name}`, ...prev].slice(0, 8));
      nextBlock();
      return;
    }

    const alignmentBonus = absOffset <= 8 ? 8 : 0;
    setPlayerStack((prev) => [...prev, { type: currentBlock, offset }]);
    setStability((value) => Math.min(100, Math.max(0, value - Math.floor(absOffset / 3) + alignmentBonus)));
    setEffort((value) => value + (currentBlock.isPositive ? 7 : 12));

    if (currentBlock.isPositive) {
      applyPositiveEffect(currentBlock);
      setMessage(absOffset <= 8 ? 'Perfect alignment. Strong module placed.' : 'Module placed, but the tower shook a little.');
    } else {
      applyNegativeEffect(currentBlock);
      setMessage('Unnecessary or risky module added. Scope and stability suffered.');
    }

    setEvents((prev) => [`Placed: ${currentBlock.name}`, ...prev].slice(0, 8));
    const nextHeight = playerStack.length + 1;
    if (nextHeight >= TARGET_HEIGHT) {
      setGameState('review');
      return;
    }
    nextBlock();
  };

  const discardBlock = () => {
    if (gameState !== 'playing') return;
    if (currentBlock.isPositive) {
      setSatisfaction((value) => Math.max(0, value - 8));
      setMessage('A useful module was discarded. Customer confidence dropped.');
      setEvents((prev) => [`Discarded useful module: ${currentBlock.name}`, ...prev].slice(0, 8));
    } else {
      setSatisfaction((value) => Math.min(100, value + 6));
      setMessage('Good call. You rejected scope creep and avoided risk.');
      setEvents((prev) => [`Rejected risky module: ${currentBlock.name}`, ...prev].slice(0, 8));
    }
    nextBlock();
  };

  useEffect(() => {
    if (gameState !== 'playing') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        placeBlock();
      }
      if (event.key.toLowerCase() === 'x') {
        discardBlock();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (gameState === 'intro') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-8">
        <p className="pc-feedback-title">🏢 System Tower: Live Architecture Duel</p>
        <p className="pc-feedback-note">
          Race MegaSoft by building an 8-floor architecture tower. Place useful modules, discard risky
          or unnecessary ones, and keep stability above zero.
        </p>
        <div className="text-left text-xs text-slate-300 max-w-2xl mx-auto my-6 space-y-2">
          <p><b>Rules:</b></p>
          <p>Press <b>SPACE</b> or <b>Place Module</b> when the moving module is centered.</p>
          <p>Use <b>Discard</b> for unnecessary or risky modules. Discarding useful modules lowers satisfaction.</p>
          <p>Poor alignment lowers stability. MegaSoft also builds over time.</p>
        </div>
        <button className="pc-continue-btn" onClick={reset}>
          Start Race
        </button>
      </div>
    );
  }

  if (gameState === 'fail') {
    return (
      <div className="pc-feedback pc-feedback-wrong text-center py-10">
        <p className="pc-feedback-title">💀 MegaSoft Took the Project!</p>
        <p className="pc-feedback-text">{message}</p>
        <button className="pc-retry-btn mt-6" onClick={reset}>
          Try Again
        </button>
      </div>
    );
  }

  if (gameState === 'review') {
    const verdict =
      unnecessaryCount > 2
        ? 'Too much scope creep entered the architecture. The system still works, but it is heavier than it should be.'
        : security < 35
          ? 'Security is thin. The system needs stronger protection before launch.'
          : performance < 35
            ? 'Performance is weak. The system may struggle under real traffic.'
            : 'Strong architecture. You kept the tower stable, useful, and focused.';

    return (
      <div className="pc-feedback pc-feedback-correct text-center py-8">
        <p className="pc-feedback-title">🏆 Post-Mortem System Review</p>
        <p className="pc-feedback-note">You beat MegaSoft and completed the architecture duel.</p>
        <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto my-5 text-xs text-left">
          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded">
            <p>Stability: <b>{stability}%</b></p>
            <p>Security: <b>{security}%</b></p>
            <p>Performance: <b>{performance}%</b></p>
            <p>Satisfaction: <b>{satisfaction}%</b></p>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded">
            <p>Resource Effort: <b>{effort}</b></p>
            <p>Unnecessary Modules: <b>{unnecessaryCount}</b></p>
            <p>Tower Integrity: <b>{integrity}%</b></p>
            <p>Floors Built: <b>{playerStack.length}/{TARGET_HEIGHT}</b></p>
          </div>
        </div>
        <p className="text-xs italic text-slate-300 max-w-xl mx-auto mb-5">{verdict}</p>
        {events.length > 0 && (
          <div className="max-w-xl mx-auto text-left text-3xs text-slate-400 mb-5">
            <p className="font-bold text-slate-300 mb-2">Decision Log:</p>
            {events.map((event, index) => (
              <p key={`${event}-${index}`}>• {event}</p>
            ))}
          </div>
        )}
        <button className="pc-continue-btn text-xs py-2 w-full max-w-xs mx-auto block" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text text-sm">🏢 System Tower (Time: {timeLeft}s)</span>
        <span className="text-2xs text-slate-400 font-bold bg-slate-900 px-2 py-0.5 border border-slate-800">
          MEGASOFT RIVALRY
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 text-3xs text-center mb-3">
        <div><span className="text-slate-500">STABILITY</span><br /><b>{stability}%</b></div>
        <div><span className="text-slate-500">SECURITY</span><br /><b>{security}%</b></div>
        <div><span className="text-slate-500">PERFORMANCE</span><br /><b>{performance}%</b></div>
        <div><span className="text-slate-500">SATISFACTION</span><br /><b>{satisfaction}%</b></div>
        <div><span className="text-slate-500">EFFORT</span><br /><b>{effort}</b></div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-300 mb-3">
        <b>Manager:</b> {message}
      </div>

      <div className="relative h-[420px] bg-slate-950 border-2 border-slate-700 overflow-hidden">
        <div className="absolute top-3 left-3 text-2xs text-emerald-400 font-bold">
          YOUR SYSTEM: {playerStack.length}/{TARGET_HEIGHT}
        </div>
        <div className="absolute top-3 right-3 text-2xs text-red-400 font-bold">
          RIVAL MEGASOFT: {rivalHeight}/{TARGET_HEIGHT}
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 top-16 w-28 h-10" style={{ transform: `translateX(calc(-50% + ${blockX}px))` }}>
          <div className={`h-full flex items-center justify-center gap-1 border-2 border-white/30 ${currentBlock.className}`}>
            <span>{currentBlock.icon}</span>
            <span className="text-[10px] font-bold truncate">{currentBlock.name}</span>
          </div>
        </div>

        <div className="absolute left-1/2 bottom-12 -translate-x-1/2 w-32">
          {playerStack.map((block, index) => (
            <div
              key={`${block.type.name}-${index}`}
              className={`h-8 mb-1 flex items-center justify-center gap-1 border border-white/20 ${block.type.className}`}
              style={{ marginLeft: `${block.offset / 2}px` }}
            >
              <span>{block.type.icon}</span>
              <span className="text-[10px] truncate">{block.type.name}</span>
            </div>
          ))}
          <div className="h-8 bg-slate-700 border border-slate-500 flex items-center justify-center text-[10px] font-bold">
            PROJECT FOUNDATION
          </div>
        </div>
      </div>

      <div className="mt-3 bg-slate-950 border border-slate-800 rounded p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-bold text-white text-xs">{currentBlock.icon} {currentBlock.name}</p>
            <p className="text-slate-400 text-3xs">{currentBlock.effectText}</p>
          </div>
          <span className={`px-2 py-0.5 text-3xs font-bold ${currentBlock.isPositive ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800'}`}>
            {currentBlock.isPositive ? 'POSITIVE MODULE' : 'RISKY MODULE'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button className="pc-continue-btn text-xs py-2" onClick={placeBlock}>
            🎯 Place Module (Drop)
          </button>
          <button className="pc-retry-btn text-xs py-2" onClick={discardBlock}>
            🗑️ Discard
          </button>
        </div>
      </div>
    </div>
  );
}
