/**
 * PcTaskModal.tsx
 * Oyuncu bilgisayar başına oturduğunda çıkan görev ekranı.
 * 6 Farklı Piksel Temalı İnteraktif Mini-Oyun barındırır (Test/ABCD yoktur):
 * 1. Gereksinim Tasnif Arenası (Requirement Sorting Game)
 * 2. Diyagram Bağlantı Bulmacası (UML Node Linker Game)
 * 3. Bant Montajı Hattı (Pipeline Conveyor Belt Game)
 * 4. Kod Hata Avcısı (Bug Smasher Arcade Game)
 * 5. Hafıza Kartı Oyunu (Memory Card Game)
 * 6. Kablo Bağlama Oyunu (Wire Connect Game)
 */

import { useEffect, useRef, useState } from 'react';

import type {
  TaskStepAuction,
  TaskStepBalanceBeam,
  TaskStepConveyor,
  TaskStepCrossword,
  TaskStepDetective,
  TaskStepMatching,
  TaskStepMaze,
  TaskStepMemory,
  TaskStepMinesweeper,
  TaskStepOrdering,
  TaskStepPipe,
  TaskStepRecipe,
  TaskStepTetrisLayers,
  TaskStepTimeline,
  TaskStepWiring,
} from '../gameData.js';
import type { TaskEntry } from '../useGameState.js';
import { MinesweeperGame } from './MinesweeperGame.js';
import { PipeGame } from './PipeGame.js';
import { SystemTowerGame } from './SystemTowerGame.js';


interface PcTaskModalProps {
  activePcTasks: TaskEntry[];
  onAdvanceTask: (taskId: string) => void;
  onLeave: () => void;
  onSkipTask?: (taskId: string) => void;
  onChangeSatisfaction?: (delta: number) => void;
}

// ─── YARDIMCI SES SENTEZLEYİCİ (Sound Synthesis) ────────────────────────────
// Web Audio API kullanarak retro oyun sesleri üretir (Harici dosyaya ihtiyaç duymaz)
const playSound = (type: 'laser' | 'coin' | 'hit' | 'explosion' | 'powerup') => {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext?: new () => AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'coin') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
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
  } catch {
    // Ses desteği yoksa sessiz geç
  }
};

// ─── OYUN 1: GEREKSİNİM TASNİF ARENASI (Sorting Game) ─────────────────────────
function RequirementSortingGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepMatching;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [posY, setPosY] = useState(5);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');
  const advancedRef = useRef(false);

  // Görev tipine göre sepet etiketleri
  const isReq = taskId.includes('req');
  const isOop = taskId.includes('concept');
  
  const leftLabel = isReq ? '🟢 FUNCTIONAL (What it does)' : isOop ? '🔷 OOP TEMPLATE (Class/Association)' : '👑 STRUCTURAL / STATIC';
  const rightLabel = isReq ? '💖 QUALITY / NFR (How it works)' : isOop ? '🔶 OOP DETAIL (Attr/Multiplicity)' : '🔮 DYNAMIC / BEHAVIORAL';

  // Doğru sepeti kontrol et
  const getCorrectSide = (idx: number): 'left' | 'right' => {
    // gameData.ts'deki sıralamaya göre indeks bazlı eşleşme
    if (taskId.includes('ch2_req_func')) {
      return (idx === 0 || idx === 3) ? 'left' : 'right';
    }
    if (taskId.includes('ch2_req_nonfunc')) {
      // 2. görev (FURPS+): Sadece Functionality (idx 0) fonksiyondur. Usability (idx 1), Reliability (idx 2) ve Performance (idx 3) kalite/NFR'dir.
      return (idx === 0) ? 'left' : 'right';
    }
    if (taskId.includes('ch4_matching_concepts')) {
      return (idx === 0 || idx === 2) ? 'left' : 'right';
    }
    if (taskId.includes('ch6_design_patterns')) {
      return (idx === 0 || idx === 3) ? 'left' : 'right';
    }
    return idx % 2 === 0 ? 'left' : 'right';
  };

  // Seviyeye göre düşüş hızını belirle (Görev geçtikçe zorlaşma!)
  // Kolay seviye (Chapter 2) için hız 0.6 (yaklaşık 13.3 saniye düşünme süresi - oyuncu rahatça okuyabilsin diye uzatıldı)
  const speed = taskId.includes('ch6') ? 1.5 : taskId.includes('ch4') ? 1.0 : 0.6;

  // Canların bitmesini dinle ve oyunu sonlandır (React render döngüsünden bağımsız useEffect ile)
  useEffect(() => {
    if (gameState !== 'playing') return;
    if (lives <= 0) {
      setGameState('fail');
    }
  }, [lives, gameState]);

  useEffect(() => {
    if (gameState !== 'win' || advancedRef.current) return;
    advancedRef.current = true;
    onAdvance(taskId);
  }, [gameState, onAdvance, taskId]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setPosY((prev) => {
        if (prev >= 80) {
          // Balon yere çarptı: Can kaybet, sonraki balona geç
          playSound('hit');
          setLives((l) => l - 1);
          nextCard();
          return 5;
        }
        return prev + speed;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [currentIndex, gameState]);

  const nextCard = () => {
    setPosY(5);
    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (next >= step.leftItems.length) {
        setGameState('win');
      }
      return next;
    });
  };

  const handleSort = (side: 'left' | 'right') => {
    if (gameState !== 'playing') return;

    const correctSide = getCorrectSide(currentIndex);
    if (side === correctSide) {
      playSound('coin');
      setScore((s) => s + 1);
    } else {
      playSound('hit');
      setLives((l) => l - 1);
    }
    nextCard();
  };

  const handleRestart = () => {
    advancedRef.current = false;
    setCurrentIndex(0);
    setPosY(5);
    setScore(0);
    setLives(3);
    setGameState('playing');
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🎉 Sorting Arena Victory!</p>
        <p className="pc-feedback-note">You classified every requirement and concept correctly.</p>
        <p className="text-sm my-4 text-emerald-400">Score: {score}/{step.leftItems.length} | Lives: {'❤️'.repeat(Math.max(0, lives))}</p>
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
        <p className="pc-feedback-title">💀 Out of Lives!</p>
        <p className="pc-feedback-text">You made too many analysis mistakes and MegaSoft grabbed the project.</p>
        <button className="pc-retry-btn mt-6" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">⚡ Requirement Sorting Arena (Increasing Difficulty)</span>
        <div className="game-stats">
          <span className="game-stat-item">Lives: <span className="text-red-500 font-bold">{'❤️'.repeat(Math.max(0, lives))}</span></span>
          <span className="game-stat-item">Score: <span className="game-stat-highlight">{score}/{step.leftItems.length}</span></span>
        </div>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        Classify the falling concept with the LEFT or RIGHT category button.
      </p>

      <div className="sorting-arena">
        {/* Düşen Gereksinim Kartı */}
        {currentIndex < step.leftItems.length && (
          <div className="sorting-card" style={{ top: `${posY}%` }}>
            <p className="sorting-card-text">{step.leftItems[currentIndex]}</p>
          </div>
        )}

        {/* Kategoriler/Sepetler */}
        <div className="sorting-buckets">
          <button className="sorting-bucket sorting-bucket-left" onClick={() => handleSort('left')}>
            {leftLabel}
            <span className="text-xs font-normal mt-1 opacity-70">← THROW LEFT</span>
          </button>
          <button className="sorting-bucket sorting-bucket-right" onClick={() => handleSort('right')}>
            {rightLabel}
            <span className="text-xs font-normal mt-1 opacity-70">THROW RIGHT →</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── OYUN 2: GEREKSİNİM ALTIN AVICISI (Gold Miner Game) ───────────────────────
function GoldMinerGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepMatching;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  const [hookAngle, setHookAngle] = useState(0);
  const [angleDir, setAngleDir] = useState(1);
  const [hookStatus, setHookStatus] = useState<'swinging' | 'extending' | 'retrieving'>('swinging');
  const [hookLength, setHookLength] = useState(30);
  const [grabbedItemIdx, setGrabbedItemIdx] = useState<number | null>(null);
  
  const [score, setScore] = useState(0);
  const [budget, setBudget] = useState(100);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');

  // Altınlar (Gereksinimler/Aktörler) ve Kayalar (Geçersiz nesneler)
  const [items, setItems] = useState([
    { id: 0, label: 'Customer (Actor)', x: 18, y: 130, radius: 48, isGold: true, grabbed: false },
    { id: 1, label: 'Customer Rep / CSR (Actor)', x: 34, y: 160, radius: 48, isGold: true, grabbed: false },
    { id: 2, label: 'Search Product (Use Case)', x: 50, y: 180, radius: 48, isGold: true, grabbed: false },
    { id: 3, label: 'Yorum Oku / View Comments (Use Case)', x: 66, y: 160, radius: 48, isGold: true, grabbed: false },
    { id: 4, label: 'Checkout (Use Case)', x: 82, y: 130, radius: 48, isGold: true, grabbed: false },
    { id: 5, label: 'SQL Sorgusu / SQL Query (Kaya)', x: 26, y: 220, radius: 35, isGold: false, grabbed: false },
    { id: 6, label: 'Java Library (Rock)', x: 50, y: 240, radius: 35, isGold: false, grabbed: false },
    { id: 7, label: 'Database Table (Rock)', x: 74, y: 220, radius: 35, isGold: false, grabbed: false },
  ]);

  const boardWidth = 630;
  const boardHeight = 280;
  const pivotX = boardWidth / 2;
  const pivotY = 0;

  // 1. Salınım ve Fırlatma Döngüsü
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      if (hookStatus === 'swinging') {
        setHookAngle((prev) => {
          const next = prev + angleDir * 2.5;
          if (next > 65) { setAngleDir(-1); return 65; }
          if (next < -65) { setAngleDir(1); return -65; }
          return next;
        });
      } else if (hookStatus === 'extending') {
        setHookLength((prev) => {
          const next = prev + 8;
          const rad = (hookAngle * Math.PI) / 180;
          const curX = pivotX + Math.sin(rad) * next;
          const curY = pivotY + Math.cos(rad) * next;

          // Sınır kontrolü
          if (curY >= boardHeight - 15 || curX <= 20 || curX >= boardWidth - 20) {
            setHookStatus('retrieving');
            return prev;
          }

          // Çarpışma kontrolü
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.grabbed) continue;

            const itemAbsX = (item.x / 100) * boardWidth;
            const itemAbsY = item.y;

            const dx = curX - itemAbsX;
            const dy = curY - itemAbsY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < item.radius + 6) {
              setGrabbedItemIdx(i);
              setHookStatus('retrieving');
              setItems((prevItems) =>
                prevItems.map((itm, idx) => (idx === i ? { ...itm, grabbed: true } : itm))
              );
              return next;
            }
          }

          return next;
        });
      } else if (hookStatus === 'retrieving') {
        setHookLength((prev) => {
          const retrieveSpeed = grabbedItemIdx !== null && !items[grabbedItemIdx].isGold ? 2.5 : 6;
          const next = prev - retrieveSpeed;

          if (next <= 30) {
            setHookStatus('swinging');
            // Kanca geri döndü, toplanan eşyayı değerlendir
            if (grabbedItemIdx !== null) {
              const grabbedItem = items[grabbedItemIdx];
              if (grabbedItem.isGold) {
                playSound('coin');
                setScore((s) => {
                  const nextS = s + 20;
                  const remainingGold = items.filter((it) => it.isGold && !it.grabbed).length;
                  if (remainingGold === 0) setGameState('win');
                  return nextS;
                });
              } else {
                playSound('explosion');
                setBudget((b) => {
                  const nextB = Math.max(0, b - 25);
                  if (nextB <= 0) setGameState('fail');
                  return nextB;
                });
              }
              setGrabbedItemIdx(null);
            }
            return 30;
          }
          return next;
        });
      }
    }, 30);

    return () => clearInterval(timer);
  }, [hookStatus, hookAngle, angleDir, hookLength, grabbedItemIdx, items, gameState]);

  const handleLaunch = () => {
    if (hookStatus !== 'swinging' || gameState !== 'playing') return;
    playSound('laser');
    setHookStatus('extending');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        handleLaunch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hookStatus, gameState]);

  const handleRestart = () => {
    setHookAngle(0);
    setAngleDir(1);
    setHookStatus('swinging');
    setHookLength(30);
    setGrabbedItemIdx(null);
    setScore(0);
    setBudget(100);
    setItems([
      { id: 0, label: 'Customer (Actor)', x: 18, y: 130, radius: 48, isGold: true, grabbed: false },
      { id: 1, label: 'Customer Rep / CSR (Actor)', x: 34, y: 160, radius: 48, isGold: true, grabbed: false },
      { id: 2, label: 'Search Product (Use Case)', x: 50, y: 180, radius: 48, isGold: true, grabbed: false },
      { id: 3, label: 'Yorum Oku / View Comments (Use Case)', x: 66, y: 160, radius: 48, isGold: true, grabbed: false },
      { id: 4, label: 'Checkout (Use Case)', x: 82, y: 130, radius: 48, isGold: true, grabbed: false },
      { id: 5, label: 'SQL Sorgusu / SQL Query (Kaya)', x: 26, y: 220, radius: 35, isGold: false, grabbed: false },
      { id: 6, label: 'Java Library (Rock)', x: 50, y: 240, radius: 35, isGold: false, grabbed: false },
      { id: 7, label: 'Database Table (Rock)', x: 74, y: 220, radius: 35, isGold: false, grabbed: false },
    ]);
    setGameState('playing');
  };

  const rad = (hookAngle * Math.PI) / 180;
  const hookEndX = pivotX + Math.sin(rad) * hookLength;
  const hookEndY = pivotY + Math.cos(rad) * hookLength;

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🎉 Gold Miner Victory!</p>
        <p className="pc-feedback-note">You collected the real actors, use cases, and relationships to complete the model.</p>
        <p className="text-sm my-4 text-emerald-400">Score: {score} | System Health: %{budget}</p>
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
        <p className="pc-feedback-title">💀 System Power Drained / Chaos!</p>
        <p className="pc-feedback-text">You pulled too many invalid technical rocks and locked the system.</p>
        <button className="pc-retry-btn mt-6" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">📐 Requirement Gold Miner: Use Case Modeling</span>
        <div className="game-stats">
          <span className="game-stat-item">System Power: <span className="text-emerald-400 font-bold">%{budget}</span></span>
          <span className="game-stat-item">Score: <span className="game-stat-highlight">{score}/100</span></span>
        </div>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        Press <b>SPACE</b> or click the button below to launch the swinging hook.
        <br />
        Collect real <b>Actors and Use Cases (gold)</b>, and avoid invalid details (rocks).
      </p>

      <div className="miner-board">
        <div className="miner-hook-pivot" />

        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          <line
            x1={`${pivotX}px`}
            y1={`${pivotY + 6}px`}
            x2={`${hookEndX}px`}
            y2={`${hookEndY}px`}
            stroke="var(--color-miner-rope)"
            strokeWidth="3"
          />
          <circle cx={`${hookEndX}px`} cy={`${hookEndY}px`} r="5" fill="var(--color-miner-gold)" />
          <path
            d={`M ${hookEndX - 8} ${hookEndY} Q ${hookEndX} ${hookEndY + 12} ${hookEndX + 8} ${hookEndY}`}
            fill="none"
            stroke="var(--color-miner-gold)"
            strokeWidth="3"
          />
        </svg>

        {items.map((item, idx) => {
          if (item.grabbed && grabbedItemIdx !== idx) return null;

          const itemAbsX = (item.x / 100) * boardWidth;
          const itemAbsY = item.y;

          const curX = grabbedItemIdx === idx ? hookEndX : itemAbsX;
          const curY = grabbedItemIdx === idx ? hookEndY + 8 : itemAbsY;

          return (
            <div
              key={idx}
              className={`miner-nugget ${item.isGold ? 'miner-nugget-gold' : 'miner-nugget-rock'}`}
              style={{
                left: `${curX - item.radius}px`,
                top: `${curY - item.radius}px`,
                width: `${item.radius * 2}px`,
                height: `${item.radius * 2}px`,
              }}
            >
              <span className="miner-nugget-text">{item.label}</span>
            </div>
          );
        })}
      </div>

      <button
        className="name-start-btn w-full mt-4 py-3 bg-indigo-700 border-indigo-400 hover:bg-indigo-600 shadow-pixel"
        onClick={handleLaunch}
        disabled={hookStatus !== 'swinging'}
      >
        🎯 Launch Hook! (SPACE)
      </button>
    </div>
  );
}

// ─── OYUN 3: BANT MONTAJI HATTI (Conveyor Assembly Game) ──────────────────────
function ConveyorAssemblyGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepOrdering;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  const [slots, setSlots] = useState<(number | null)[]>(() =>
    Array(step.items.length).fill(null)
  );
  const [beltItems, setBeltItems] = useState<number[]>(() =>
    step.items.map((_, i) => i)
  );
  const [leverPulled, setLeverPulled] = useState(false);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [wrongSlots, setWrongSlots] = useState<number[]>([]);

  const handleBoxClick = (beltIdx: number) => {
    if (leverPulled || checked) return;

    // İlk boş slotu bul
    const emptySlotIdx = slots.indexOf(null);
    if (emptySlotIdx === -1) return; // Boş yer yok

    playSound('laser');
    setSlots((prev) => {
      const next = [...prev];
      next[emptySlotIdx] = beltIdx;
      return next;
    });

    setBeltItems((prev) => prev.filter((item) => item !== beltIdx));
  };

  const handleSlotClick = (slotIdx: number) => {
    if (leverPulled || checked) return;

    const itemIdx = slots[slotIdx];
    if (itemIdx === null) return;

    playSound('hit');
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });

    setBeltItems((prev) => [...prev, itemIdx]);
  };

  const handlePullLever = () => {
    if (slots.includes(null)) return; // Tüm slotlar dolmalı

    playSound('hit');
    setLeverPulled(true);

    // 1 saniye kol çekme animasyonunu bekle
    setTimeout(() => {
      // Doğruluğu kontrol et: slots[i] === step.correctOrder[i]
      const wrongs: number[] = [];
      let correct = true;

      step.correctOrder.forEach((expectedIdx, position) => {
        if (slots[position] !== expectedIdx) {
          correct = false;
          wrongs.push(position);
        }
      });

      setIsCorrect(correct);
      setChecked(true);
      setLeverPulled(false);

      if (correct) {
        playSound('powerup');
      } else {
        playSound('explosion');
        setWrongSlots(wrongs);

        // Hatalı kutuları montaj hattından bant geri düşür
        setTimeout(() => {
          setSlots((prev) => {
            const next = [...prev];
            const itemsToReturn: number[] = [];
            wrongs.forEach((w) => {
              const item = next[w];
              if (item !== null) itemsToReturn.push(item);
              next[w] = null;
            });
            setBeltItems((b) => [...b, ...itemsToReturn]);
            return next;
          });
          setWrongSlots([]);
          setChecked(false);
        }, 2000);
      }
    }, 1000);
  };

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🏭 Assembly Line (Process Ordering)</span>
        <span className="game-stat-item">Empty Slots: <span className="game-stat-highlight">{slots.filter(s => s === null).length}</span></span>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        Place the moving boxes into the slots in order, then pull the red lever.
      </p>

      <div className="conveyor-board">
        {/* Hareketli Üretim Bandı */}
        <div className="conveyor-belt-track conveyor-belt-animated">
          {beltItems.map((itemIdx) => (
            <div
              key={itemIdx}
              className="conveyor-item-box"
              onClick={() => handleBoxClick(itemIdx)}
            >
              <span className="conveyor-box-text">{step.items[itemIdx]}</span>
            </div>
          ))}
        </div>

        {/* Montaj Yuvaları */}
        <div className="conveyor-slots-zone">
          {slots.map((itemIdx, idx) => {
            const isFilled = itemIdx !== null;
            const isWrong = wrongSlots.includes(idx);

            let borderCls = 'border-slate-600 bg-slate-900';
            if (isWrong) borderCls = 'border-red-500 bg-red-950 animate-pulse';
            else if (checked && isFilled) borderCls = 'border-emerald-500 bg-emerald-950';

            return (
              <div
                key={idx}
                className={`conveyor-slot border-2 border-dashed ${borderCls} transition-all`}
                onClick={() => isFilled && handleSlotClick(idx)}
              >
                <span className="conveyor-slot-num">{idx + 1}. STEP</span>
                {isFilled ? (
                  <span className="conveyor-box-text text-amber-300 font-bold">{step.items[itemIdx!]}</span>
                ) : (
                  <span className="text-slate-600 text-2xs">KUTU KOYUN</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Kırmızı Şalter (Lever) */}
        {!slots.includes(null) && (
          <div className="conveyor-lever-container">
            <div
              className={`conveyor-lever ${leverPulled ? 'conveyor-lever-pulled' : ''}`}
              onClick={handlePullLever}
            >
              <div className="conveyor-lever-knob" />
            </div>
            <span className="conveyor-lever-label">START</span>
          </div>
        )}
      </div>

      {checked && !isCorrect && (
        <div className="pc-feedback pc-feedback-wrong mt-4">
          <p className="pc-feedback-title">🚨 LINE JAMMED (Ordering Error)!</p>
          <p className="pc-feedback-text">The incorrectly ordered boxes were thrown off the line. Review the sequence.</p>
        </div>
      )}

      {checked && isCorrect && (
        <div className="pc-feedback pc-feedback-correct mt-4">
          <p className="pc-feedback-title">🎉 Process Ran Perfectly!</p>
          <p className="pc-feedback-note">The assembly line completed successfully and delivery was made.</p>
          <p className="my-2 text-xs italic">{step.learningNote}</p>
          <button className="pc-continue-btn mt-4" onClick={() => onAdvance(taskId)}>
            Continue →
          </button>
        </div>
      )}
    </div>
  );
}

// ─── OYUN 4: GEREKSİNİM ÇEKİÇ ARENASI (Bug Smasher Arcade Game) ───────────────
function BugSmasherArcade({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepMatching;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  // 4 Farklı Gereksinim ve Koordinatları (Yavaş süzülen balonlar)
  const [bugs, setBugs] = useState<Array<{ id: number; label: string; x: number; y: number; dx: number; dy: number; smashed: boolean }>>([
    { id: 0, label: 'User can add products to the cart', x: 10, y: 15, dx: 0.4, dy: 0.3, smashed: false },
    { id: 1, label: 'Mobile interface should be clean and simple', x: 50, y: 30, dx: -0.3, dy: 0.4, smashed: false },
    { id: 2, label: 'Data must not be lost during a power outage', x: 25, y: 60, dx: 0.3, dy: -0.3, smashed: false },
    { id: 3, label: 'Order validation must finish under 1 second', x: 70, y: 70, dx: -0.4, dy: -0.2, smashed: false },
  ]);

  const [activeHammer, setActiveHammer] = useState<number | null>(null);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');

  const hammers = [
    { id: 0, label: 'Functional Hammer 🟢' },
    { id: 1, label: 'Usability Hammer 🎨' },
    { id: 2, label: 'Reliability Hammer 🔒' },
    { id: 3, label: 'Performance Hammer ⚡' },
  ];

  // Balonların çok yavaş hareket döngüsü (Okunabilirlik için hız 10 kat düşürüldü)
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setBugs((prevBugs) =>
        prevBugs.map((b) => {
          if (b.smashed) return b;
          const nextX = b.x + b.dx;
          const nextY = b.y + b.dy;
          let nextDx = b.dx;
          let nextDy = b.dy;

          // Sınır kontrolü (Sıçrama)
          if (nextX < 2 || nextX > 80) nextDx = -b.dx;
          if (nextY < 2 || nextY > 80) nextDy = -b.dy;

          return {
            ...b,
            x: Math.max(2, Math.min(80, nextX)),
            y: Math.max(2, Math.min(80, nextY)),
            dx: nextDx,
            dy: nextDy,
          };
        })
      );
    }, 100);

    return () => clearInterval(timer);
  }, [gameState]);

  const handleBugClick = (bugId: number) => {
    if (gameState !== 'playing') return;

    if (activeHammer === null) {
      alert('Choose one of the hammers below first.');
      return;
    }

    if (activeHammer === bugId) {
      // Doğru eşleşme
      playSound('explosion');
      setBugs((prev) =>
        prev.map((b) => (b.id === bugId ? { ...b, smashed: true } : b))
      );
    } else {
      // Yanlış çekiç: Can kaybet, ancak balon hızlanmasın (okunabilirlik korunsun!)
      playSound('hit');
      setLives((l) => l - 1);
    }
  };

  // Kazandı mı / Kaybetti mi Kontrolü (React render döngüsünü kırmadan güvenle useEffect ile)
  useEffect(() => {
    if (gameState !== 'playing') return;
    const allSmashed = bugs.every((b) => b.smashed);
    if (allSmashed) {
      setGameState('win');
    }
  }, [bugs, gameState]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    if (lives <= 0) {
      setGameState('fail');
    }
  }, [lives, gameState]);

  const handleRestart = () => {
    setBugs([
      { id: 0, label: 'User can add products to the cart', x: 10, y: 15, dx: 0.4, dy: 0.3, smashed: false },
      { id: 1, label: 'Mobile interface should be clean and simple', x: 50, y: 30, dx: -0.3, dy: 0.4, smashed: false },
      { id: 2, label: 'Data must not be lost during a power outage', x: 25, y: 60, dx: 0.3, dy: -0.3, smashed: false },
      { id: 3, label: 'Order validation must finish under 1 second', x: 70, y: 70, dx: -0.4, dy: -0.2, smashed: false },
    ]);
    setActiveHammer(null);
    setLives(3);
    setGameState('playing');
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🏆 REQUIREMENTS FULLY VALIDATED!</p>
        <p className="pc-feedback-note">You validated the system by smashing every requirement type with the right hammer. MegaSoft is out.</p>
        <p className="my-2 text-xs italic">{step.learningNote}</p>
        <button className="pc-continue-btn mt-6" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  if (gameState === 'fail') {
    return (
      <div className="pc-feedback pc-feedback-wrong text-center py-10">
        <p className="pc-feedback-title">🚨 REQUIREMENT CHAOS!</p>
        <p className="pc-feedback-text">Wrong hammers mixed the requirements and locked the system.</p>
        <button className="pc-retry-btn mt-6" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🔬 Code Bug Hunter (Test Levels)</span>
        <div className="game-stats">
          <span className="game-stat-item">System Power: <span className="text-red-500 font-bold">{'❤️'.repeat(Math.max(0, lives))}</span></span>
          <span className="game-stat-item">Temizlenen: <span className="game-stat-highlight">{bugs.filter(b => b.smashed).length}/4</span></span>
        </div>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        Pick the <b>Test Hammer</b> for the bug type, then smash the matching floating <b>Bug</b>.
      </p>

      {/* Oyun Ekranı */}
      <div className="smasher-board">
        {bugs.map((b) => {
          if (b.smashed) return null;
          return (
            <div
              key={b.id}
              className="smasher-bug cursor-pointer select-none"
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
              onClick={() => handleBugClick(b.id)}
            >
              <span className="text-lg">👾</span>
              <span className="smasher-bug-text">{b.label}</span>
            </div>
          );
        })}
      </div>

      {/* Silah/Çekiç Barı */}
      <div className="smasher-tools-bar mt-4">
        {hammers.map((h) => {
          const isActive = activeHammer === h.id;
          return (
            <button
              key={h.id}
              className={`smasher-tool-btn ${isActive ? 'smasher-tool-active' : ''}`}
              onClick={() => {
                playSound('laser');
                setActiveHammer(h.id);
              }}
            >
              {h.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── OYUN 5: HAFIZA KARTI OYUNU (Memory Card Game) ────────────────────────────
function MemoryCardGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepMemory;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  // Kartları oluştur: her çift için bir concept ve bir definition kartı
  const buildCards = () => {
    const cards: { id: number; pairIndex: number; type: 'concept' | 'definition'; text: string; flipped: boolean; matched: boolean }[] = [];
    step.pairs.forEach((pair, i) => {
      cards.push({ id: i * 2, pairIndex: i, type: 'concept', text: pair.concept, flipped: false, matched: false });
      cards.push({ id: i * 2 + 1, pairIndex: i, type: 'definition', text: pair.definition, flipped: false, matched: false });
    });
    // Fisher-Yates karıştırma
    for (let j = cards.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [cards[j], cards[k]] = [cards[k], cards[j]];
    }
    return cards;
  };

  const [cards, setCards] = useState(() => buildCards());
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [lives, setLives] = useState(3);
  const [moves, setMoves] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');
  const [lockBoard, setLockBoard] = useState(false);
  const [timer, setTimer] = useState(0);

  // Zamanlayıcı
  useEffect(() => {
    if (gameState !== 'playing') return;
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [gameState]);

  // Canların bitmesini dinle ve oyunu sonlandır (React render döngüsünden bağımsız useEffect ile)
  useEffect(() => {
    if (gameState !== 'playing') return;
    if (lives <= 0) {
      setGameState('fail');
    }
  }, [lives, gameState]);

  const handleCardClick = (cardId: number) => {
    if (lockBoard || gameState !== 'playing') return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    // Kartı çevir
    const newCards = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    setCards(newCards);
    const newFlipped = [...flippedIds, cardId];
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLockBoard(true);

      const first = newCards.find((c) => c.id === newFlipped[0])!;
      const second = newCards.find((c) => c.id === newFlipped[1])!;

      if (first.pairIndex === second.pairIndex && first.type !== second.type) {
        // Eşleşme başarılı
        playSound('coin');
        const matched = newCards.map((c) =>
          c.pairIndex === first.pairIndex ? { ...c, matched: true, flipped: true } : c
        );
        setCards(matched);
        setFlippedIds([]);
        setLockBoard(false);

        // Kazanma kontrolü
        if (matched.every((c) => c.matched)) {
          setGameState('win');
        }
      } else {
        // Eşleşme başarısız
        playSound('hit');
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              newFlipped.includes(c.id) && !c.matched ? { ...c, flipped: false } : c
            )
          );
          setFlippedIds([]);
          setLockBoard(false);
          setLives((l) => l - 1);
        }, 1000);
      }
    }
  };

  const handleRestart = () => {
    setCards(buildCards());
    setFlippedIds([]);
    setLives(3);
    setMoves(0);
    setGameState('playing');
    setLockBoard(false);
    setTimer(0);
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🧠 Memory Master!</p>
        <p className="pc-feedback-note">You matched every concept-definition pair successfully.</p>
        <p className="text-sm my-4 text-emerald-400">Moves: {moves} | Time: {formatTime(timer)} | Lives: {'❤️'.repeat(Math.max(0, lives))}</p>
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
        <p className="pc-feedback-title">💀 Out of Lives!</p>
        <p className="pc-feedback-text">{step.explanation}</p>
        <button className="pc-retry-btn mt-6" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🧠 Memory Card Game</span>
        <div className="game-stats">
          <span className="game-stat-item">Lives: <span className="text-red-500 font-bold">{'❤️'.repeat(Math.max(0, lives))}</span></span>
          <span className="game-stat-item">Moves: <span className="game-stat-highlight">{moves}</span></span>
          <span className="game-stat-item">⏱ <span className="game-stat-highlight">{formatTime(timer)}</span></span>
        </div>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        {step.question}
      </p>

      <div className="memory-grid">
        {cards.map((card) => (
          <div
            key={card.id}
            className={`memory-card${card.flipped ? ' memory-card-flipped' : ''}${card.matched ? ' memory-card-matched' : ''}`}
            onClick={() => handleCardClick(card.id)}
          >
            <div className="memory-card-inner">
              <div className="memory-card-back">❓</div>
              <div className={`memory-card-front ${card.type === 'concept' ? 'memory-card-concept' : 'memory-card-definition'}`}>
                {card.text}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── OYUN 6: KABLO BAĞLAMA OYUNU (Wire Connect Game) ──────────────────────────
function WireConnectGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepWiring;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  const [currentWireIndex, setCurrentWireIndex] = useState(0);
  const [connectedWires, setConnectedWires] = useState<[number, number][]>([]);
  const [selectedSource, setSelectedSource] = useState<number | null>(null);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');
  const [errorFlash, setErrorFlash] = useState<{ source: number; target: number } | null>(null);

  // Renk paleti (bağlı kablolar için)
  const wireColors = ['#' + '10b981', '#' + '3b82f6', '#' + 'f59e0b', '#' + 'ec4899', '#' + '8b5cf6', '#' + '06b6d4'];

  // Canların bitmesini dinle ve oyunu sonlandır (React render döngüsünden bağımsız useEffect ile)
  useEffect(() => {
    if (gameState !== 'playing') return;
    if (lives <= 0) {
      setGameState('fail');
    }
  }, [lives, gameState]);

  const handleSourceClick = (sourceIdx: number) => {
    if (gameState !== 'playing') return;
    // Sadece sıradaki kaynak tıklanabilir
    const expectedSource = step.correctWires[currentWireIndex]?.[0];
    if (sourceIdx !== expectedSource) return;
    playSound('laser');
    setSelectedSource(sourceIdx);
  };

  const handleTargetClick = (targetIdx: number) => {
    if (gameState !== 'playing' || selectedSource === null) return;

    const expected = step.correctWires[currentWireIndex];
    if (selectedSource === expected[0] && targetIdx === expected[1]) {
      // Doğru bağlantı
      playSound('coin');
      const newWires = [...connectedWires, [selectedSource, targetIdx] as [number, number]];
      setConnectedWires(newWires);
      setSelectedSource(null);

      if (newWires.length >= step.correctWires.length) {
        setGameState('win');
      } else {
        setCurrentWireIndex((prev) => prev + 1);
      }
    } else {
      // Yanlış bağlantı
      playSound('hit');
      setErrorFlash({ source: selectedSource, target: targetIdx });
      setSelectedSource(null);
      setTimeout(() => setErrorFlash(null), 800);
      setLives((l) => l - 1);
    }
  };

  const handleRestart = () => {
    setCurrentWireIndex(0);
    setConnectedWires([]);
    setSelectedSource(null);
    setLives(3);
    setGameState('playing');
    setErrorFlash(null);
  };


  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🔌 Wiring Complete!</p>
        <p className="pc-feedback-note">You connected every message wire in the correct order.</p>
        <p className="text-sm my-4 text-emerald-400">Connected Wires: {connectedWires.length}/{step.correctWires.length} | Lives: {'❤️'.repeat(Math.max(0, lives))}</p>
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
        <p className="pc-feedback-title">💀 Kablolar Koptu!</p>
        <p className="pc-feedback-text">{step.explanation}</p>
        <button className="pc-retry-btn mt-6" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  // SVG kablo çizgisi hesaplama
  const boardHeight = step.sources.length * 52 + 20;

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🔌 Wire Connection Game</span>
        <div className="game-stats">
          <span className="game-stat-item">Lives: <span className="text-red-500 font-bold">{'❤️'.repeat(Math.max(0, lives))}</span></span>
          <span className="game-stat-item">Kablo: <span className="game-stat-highlight">{connectedWires.length}/{step.correctWires.length}</span></span>
        </div>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        {step.question}
      </p>

      <div className="wire-board" style={{ height: `${boardHeight}px` }}>
        {/* SVG Bağlantı Çizgileri */}
        <svg className="wire-svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }}>
          {connectedWires.map(([sIdx, tIdx], wireI) => {
            const sY = sIdx * 52 + 30;
            const tY = tIdx * 52 + 30;
            return (
              <line
                key={wireI}
                x1="32%"
                y1={`${sY}px`}
                x2="68%"
                y2={`${tY}px`}
                stroke={wireColors[wireI % wireColors.length]}
                strokeWidth="3"
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 4px ${wireColors[wireI % wireColors.length]})` }}
              />
            );
          })}
          {/* Hata flash çizgisi */}
          {errorFlash && (
            <line
              x1="32%"
              y1={`${errorFlash.source * 52 + 30}px`}
              x2="68%"
              y2={`${errorFlash.target * 52 + 30}px`}
              stroke={'#' + 'ef4444'}
              strokeWidth="3"
              strokeDasharray="8 4"
              className="wire-error-line"
            />
          )}
        </svg>

        {/* Sol Sütun: Kaynaklar */}
        <div className="wire-column wire-column-left">
          {step.sources.map((label, idx) => {
            const isActiveSource = step.correctWires[currentWireIndex]?.[0] === idx && !connectedWires.some((_, i) => i === currentWireIndex);
            const isSelected = selectedSource === idx;
            // Kaynak için hangi kablo indekslerinin bağlandığını bul
            const isThisSlotDone = currentWireIndex > idx || connectedWires.length > idx;

            return (
              <div
                key={idx}
                className={`wire-node wire-node-source${isActiveSource && !isSelected ? ' wire-node-active' : ''}${isSelected ? ' wire-node-selected' : ''}${isThisSlotDone && !isActiveSource && !isSelected ? ' wire-node-connected' : ''}`}
                onClick={() => handleSourceClick(idx)}
              >
                <span className="wire-node-index">{idx + 1}.</span>
                <span className="wire-node-label">{label}</span>
              </div>
            );
          })}
        </div>

        {/* Sağ Sütun: Hedefler */}
        <div className="wire-column wire-column-right">
          {step.targets.map((label, idx) => {
            const isConnected = connectedWires.some(([, t]) => t === idx);
            const isErrorTarget = errorFlash?.target === idx;

            return (
              <div
                key={idx}
                className={`wire-node wire-node-target${isConnected ? ' wire-node-connected' : ''}${isErrorTarget ? ' wire-node-error' : ''}${selectedSource !== null && !isConnected ? ' wire-node-clickable' : ''}`}
                onClick={() => handleTargetClick(idx)}
              >
                <span className="wire-node-label">{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── YENİ REACT MİNİ-OYUN BİLEŞENLERİ ─────────────────────────────────────────

function CrosswordGame({
  step,
  taskId,
  onAdvance,
  onChangeSatisfaction,
}: {
  step: TaskStepCrossword;
  taskId: string;
  onAdvance: (taskId: string) => void;
  onChangeSatisfaction?: (delta: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    step.words.forEach((w) => {
      initial[w.word] = w.word[0].toUpperCase();
    });
    return initial;
  });
  const [hintsCount, setHintsCount] = useState<Record<string, number>>({});
  const [gameState, setGameState] = useState<'playing' | 'win'>('playing');

  const handleInputChange = (word: string, val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [word]: val.toUpperCase(),
    }));
  };

  const handleRequestHint = (word: string) => {
    const currentHints = hintsCount[word] || 0;
    if (currentHints >= 2) {
      alert('You reached the maximum letter-hint limit (2) for this word.');
      return;
    }

    playSound('coin');

    const targetWord = word.toUpperCase();
    const currentAnswer = (answers[word] || '').toUpperCase().padEnd(word.length, ' ');

    const newAnswerChars = [...currentAnswer];
    if (currentHints === 0) {
      newAnswerChars[0] = targetWord[0];
      newAnswerChars[1] = targetWord[1];
    } else {
      newAnswerChars[0] = targetWord[0];
      newAnswerChars[1] = targetWord[1];
      newAnswerChars[2] = targetWord[2];
    }
    const newAnswer = newAnswerChars.join('').trimEnd();

    setAnswers((prev) => ({
      ...prev,
      [word]: newAnswer,
    }));
    setHintsCount((prev) => ({
      ...prev,
      [word]: currentHints + 1,
    }));
  };

  const handleCheck = () => {
    let allCorrect = true;
    step.words.forEach((w) => {
      const userVal = (answers[w.word] || '').trim().replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C');
      const targetVal = w.word.toUpperCase().replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C');
      if (userVal !== targetVal) {
        allCorrect = false;
      }
    });

    if (allCorrect) {
      playSound('powerup');
      setGameState('win');
    } else {
      playSound('hit');
      alert('Some words are wrong or missing. Please check them.');
      onChangeSatisfaction && onChangeSatisfaction(-3);
    }
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🧩 Crossword Solved!</p>
        <p className="pc-feedback-note">You matched the OOP concepts and completed the crossword.</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🧩 Concept Crossword</span>
      </div>

      <div className="flex flex-col gap-4 mt-2">
        {step.words.map((w, idx) => {
          const userVal = answers[w.word] || '';
          const isCorrect = userVal.replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C') === w.word.replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C');
          const currentHints = hintsCount[w.word] || 0;

          return (
            <div key={idx} className="flex flex-col gap-2 p-3 bg-slate-900 border border-slate-700 rounded">
              <div className="text-xs text-amber-400 font-bold">Soru {idx + 1}: {w.clue}</div>
              <div className="flex items-center gap-3 mt-1">
                <input
                  type="text"
                  maxLength={w.word.length}
                  value={userVal}
                  placeholder={w.word.substring(0, Math.min(2, w.word.length)).toUpperCase() + '_ '.repeat(Math.max(0, w.word.length - 2))}
                  autoComplete="off"
                  className={`bg-slate-950 border-2 text-white font-mono p-2 text-base rounded tracking-widest ${isCorrect ? 'border-emerald-500 text-emerald-400' : 'border-slate-600'}`}
                  style={{ width: `${w.word.length * 24 + 32}px`, textAlign: 'center', fontSize: '16px' }}
                  onChange={(e) => handleInputChange(w.word, e.target.value)}
                />
                <span className="text-2xs text-slate-500 whitespace-nowrap">({w.word.length} harf)</span>
                <button
                  onClick={() => handleRequestHint(w.word)}
                  disabled={isCorrect || currentHints >= 2}
                  className={`px-3 py-2 text-xs font-bold rounded border cursor-pointer transition-all flex items-center gap-1 whitespace-nowrap ${
                    isCorrect
                      ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                      : currentHints >= 2
                      ? 'bg-red-950/20 border-red-900/50 text-red-400 cursor-not-allowed'
                      : 'bg-amber-950/40 hover:bg-amber-900/60 border-amber-500/50 hover:border-amber-400 text-amber-300 active:scale-95 animate-pulse'
                  }`}
                  style={{ animationDuration: '2s' }}
                >
                  💡 Ask for Letter ({2 - currentHints})
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button className="pc-continue-btn w-full mt-4 py-2 cursor-pointer bg-indigo-700 hover:bg-indigo-600 border-none rounded text-white font-bold" onClick={handleCheck}>
        ✓ Kontrol Et
      </button>
    </div>
  );
}

function BalanceBeamGame({
  step,
  taskId,
  onAdvance,
  onChangeSatisfaction,
}: {
  step: TaskStepBalanceBeam;
  taskId: string;
  onAdvance: (taskId: string) => void;
  onChangeSatisfaction?: (delta: number) => void;
}) {
  const [bars, setBars] = useState<Record<string, number>>({ scope: 30, time: 30, cost: 30 });
  const [satisfaction, setSatisfaction] = useState(50);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [gameOver, setGameOver] = useState<'playing' | 'win' | 'fail'>('playing');

  const handleChoice = (effect: { scope?: number; time?: number; cost?: number; satisfaction?: number }) => {
    const nextBars = {
      scope: Math.min(100, Math.max(0, bars.scope + (effect.scope || 0))),
      time: Math.min(100, Math.max(0, bars.time + (effect.time || 0))),
      cost: Math.min(100, Math.max(0, bars.cost + (effect.cost || 0))),
    };

    const nextSat = Math.min(100, Math.max(0, satisfaction + (effect.satisfaction || 0)));

    if (nextBars.scope >= 80 || nextBars.time >= 80 || nextBars.cost >= 80) {
      playSound('explosion');
      setGameOver('fail');
      onChangeSatisfaction && onChangeSatisfaction(-15);
      return;
    }

    setBars(nextBars);
    setSatisfaction(nextSat);

    const nextIdx = scenarioIdx + 1;
    if (nextIdx >= step.scenarios.length) {
      playSound('powerup');
      setGameOver('win');
    } else {
      playSound('coin');
      setScenarioIdx(nextIdx);
    }
  };

  const handleRestart = () => {
    setBars({ scope: 30, time: 30, cost: 30 });
    setSatisfaction(50);
    setScenarioIdx(0);
    setGameOver('playing');
  };

  if (gameOver === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">⚖️ Iron Triangle Korundu!</p>
        <p className="pc-feedback-note">You completed the project by balancing critical decisions.</p>
        <p className="text-xs my-2 text-emerald-400">Scope: %{bars.scope} | Time: %{bars.time} | Resource: %{bars.cost} | Satisfaction: %{satisfaction}</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  if (gameOver === 'fail') {
    return (
      <div className="pc-feedback pc-feedback-wrong text-center py-10">
        <p className="pc-feedback-title">💥 Project Collapsed!</p>
        <p className="pc-feedback-text">One Iron Triangle bar exceeded 80% and the constraints broke.</p>
        <button className="pc-retry-btn mt-6 cursor-pointer" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  const currentScenario = step.scenarios[scenarioIdx];

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">⚖️ Iron Triangle Terazisi</span>
        <span className="game-stat-item">Senaryo: {scenarioIdx + 1}/{step.scenarios.length}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 bg-slate-900 p-3 border border-slate-700 mt-2">
        {[['scope', 'Scope 📐', 'bg-sky-500'], ['time', 'Time ⏱', 'bg-amber-500'], ['cost', 'Resource 💠', 'bg-emerald-500'], ['satisfaction', 'Satisfaction 😊', 'bg-rose-500']].map(([key, label, color]) => {
          const val = key === 'satisfaction' ? satisfaction : bars[key];
          const isDanger = key !== 'satisfaction' && val >= 70;
          return (
            <div key={key} className="flex flex-col gap-1">
              <span className="text-2xs font-bold text-slate-300">{label}</span>
              <div className="w-full h-4 bg-slate-950 border border-slate-800 relative">
                <div
                  className={`h-full ${isDanger ? 'bg-red-600 animate-pulse' : color}`}
                  style={{ width: `${val}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-3xs font-mono font-bold text-white">%{val}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-950 border border-slate-800 p-4 mt-4 text-center rounded">
        <h4 className="text-sm font-bold text-indigo-400 mb-1">📋 {currentScenario.title}</h4>
        <p className="text-xs text-slate-300 mb-4">{currentScenario.desc}</p>
        <div className="flex flex-col gap-2">
          {currentScenario.choices.map((c, idx) => (
            <button
              key={idx}
              className="text-xs text-left bg-slate-900 border border-slate-700 hover:bg-slate-800 p-2 text-slate-200 cursor-pointer rounded transition-colors"
              onClick={() => handleChoice(c.effect)}
            >
              {c.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function AuctionGame({
  step,
  taskId,
  onAdvance,
  onChangeSatisfaction,
}: {
  step: TaskStepAuction;
  taskId: string;
  onAdvance: (taskId: string) => void;
  onChangeSatisfaction?: (delta: number) => void;
}) {
  const calculatedBudget = step.resources.reduce((sum, r) => sum + r.value, 0) - 5;
  const [budget, setBudget] = useState(calculatedBudget);
  const [inventory, setInventory] = useState<string[]>([]);
  const [resIdx, setResIdx] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');

  const currentRes = step.resources[resIdx];
  const npcBid = currentRes ? Math.floor(currentRes.minBid * 1.3) : 0;
  const [bidValue, setBidValue] = useState(0);

  useEffect(() => {
    if (currentRes) {
      setBidValue(0);
    }
  }, [resIdx]);

  const handleBid = () => {
    if (bidValue < currentRes.minBid) {
      alert(`Minimum bid must be at least ${currentRes.minBid}.`);
      return;
    }
    if (bidValue > budget) {
      alert('Not enough resource rights.');
      return;
    }

    if (bidValue > npcBid) {
      playSound('coin');
      setBudget((b) => b - bidValue);
      setInventory((prev) => [...prev, currentRes.name]);
    } else {
      playSound('hit');
      alert('Your bid was lower than the competitor bid. You lost the resource.');
    }

    advanceAuction();
  };

  const handlePass = () => {
    playSound('hit');
    advanceAuction();
  };

  const advanceAuction = () => {
    const nextIdx = resIdx + 1;
    if (nextIdx >= step.resources.length) {
      const collectedInv = inventory;
      const essentialMissing = step.resources
        .filter((r) => r.essential)
        .filter((r) => !collectedInv.includes(r.name));

      if (essentialMissing.length === 0) {
        playSound('powerup');
        setGameState('win');
      } else {
        playSound('explosion');
        setGameState('fail');
        onChangeSatisfaction && onChangeSatisfaction(-15);
      }
    } else {
      setResIdx(nextIdx);
    }
  };

  const handleRestart = () => {
    setBudget(calculatedBudget);
    setInventory([]);
    setResIdx(0);
    setGameState('playing');
    setBidValue(0);
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">💰 Auction Won!</p>
        <p className="pc-feedback-note">You avoided luxuries and secured all required system resources.</p>
        <p className="text-xs my-2 text-emerald-400">Remaining Resource Rights: {budget} units | Inventory: {inventory.join(', ')}</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  if (gameState === 'fail') {
    return (
      <div className="pc-feedback pc-feedback-wrong text-center py-10">
        <p className="pc-feedback-title">🚨 Auction Failed!</p>
        <p className="pc-feedback-text">You failed to buy required critical resources (PostgreSQL or Cloud Hosting).</p>
        <button className="pc-retry-btn mt-6 cursor-pointer" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">💰 Resource Auction</span>
        <span className="game-stat-item">💠 Resource Rights: {budget} | Resource: {resIdx + 1}/{step.resources.length}</span>
      </div>

      <div className="bg-slate-900 border border-slate-700 p-4 mt-2 rounded">
        <h4 className="text-sm font-bold text-amber-400">{currentRes.name} {currentRes.essential && '⚠️ (ZORUNLU)'}</h4>
        <p className="text-xs text-slate-300 my-1">{currentRes.desc}</p>
        <div className="text-3xs text-slate-500 font-mono">Value: {currentRes.value} points | Minimum Bid: {currentRes.minBid}</div>
      </div>

      <div className="flex justify-between items-center bg-slate-950 p-2 my-2 border border-slate-800 rounded">
        <span className="text-2xs text-slate-400">🤖 Competitor Bid:</span>
        <span className="text-xs font-mono font-bold text-rose-400">{npcBid} birim</span>
      </div>

      <div className="flex gap-3 items-center justify-center mt-4">
        <input
          type="number"
          min={currentRes.minBid}
          max={budget}
          value={bidValue}
          onChange={(e) => setBidValue(Math.max(0, parseInt(e.target.value) || 0))}
          className="bg-slate-950 text-white font-mono p-3 border-2 border-amber-500 text-center rounded"
          style={{ width: '120px', fontSize: '20px', fontWeight: 'bold' }}
        />
        <button className="bg-emerald-700 hover:bg-emerald-600 border-none text-white font-bold py-3 px-5 rounded cursor-pointer transition-colors" style={{ fontSize: '14px' }} onClick={handleBid}>
          Bid
        </button>
        <button className="bg-red-700 hover:bg-red-600 border-none text-white font-bold py-3 px-5 rounded cursor-pointer transition-colors" style={{ fontSize: '14px' }} onClick={handlePass}>
          Skip
        </button>
      </div>

      <div className="mt-4">
        <span className="text-2xs text-slate-400 block mb-1">📦 Purchased:</span>
        <div className="flex flex-wrap gap-1">
          {inventory.map((item, idx) => (
            <span key={idx} className="bg-slate-900 border border-slate-700 text-slate-300 text-3xs px-2 py-1 rounded">{item}</span>
          ))}
          {inventory.length === 0 && <span className="text-3xs text-slate-500 italic">No resources yet</span>}
        </div>
      </div>
    </div>
  );
}

function DetectiveGame({
  step,
  taskId,
  onAdvance,
  onChangeSatisfaction,
}: {
  step: TaskStepDetective;
  taskId: string;
  onAdvance: (taskId: string) => void;
  onChangeSatisfaction?: (delta: number) => void;
}) {
  const tabs = Object.keys(step.sources);
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [collectedClues, setCollectedClues] = useState<string[]>([]);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');

  const handleClueClick = (clue: string) => {
    setCollectedClues((prev) => {
      if (prev.includes(clue)) {
        return prev.filter((c) => c !== clue);
      } else {
        if (prev.length >= 6) {
          alert('The evidence board can hold at most 6 clues.');
          return prev;
        }
        return [...prev, clue];
      }
    });
  };

  const handleHypothesis = (correct: boolean) => {
    const hasCorrectSupportingClue = step.correctClues.some((cc) =>
      collectedClues.some((uc) => uc.includes(cc))
    );

    if (correct && hasCorrectSupportingClue) {
      playSound('powerup');
      setGameState('win');
    } else {
      playSound('explosion');
      setGameState('fail');
      onChangeSatisfaction && onChangeSatisfaction(-12);
    }
  };

  const handleRestart = () => {
    setCollectedClues([]);
    setGameState('playing');
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🕵️ Root Cause Identified!</p>
        <p className="pc-feedback-note">You correctly diagnosed the connection pool leak that caused system failures.</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  if (gameState === 'fail') {
    return (
      <div className="pc-feedback pc-feedback-wrong text-center py-10">
        <p className="pc-feedback-title">🚨 Wrong Diagnosis / Missing Evidence!</p>
        <p className="pc-feedback-text">Your diagnosis was wrong or you did not collect enough supporting evidence.</p>
        <button className="pc-retry-btn mt-6 cursor-pointer" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🕵️ Sistem Dedektifi</span>
        <span className="game-stat-item">Evidence: {collectedClues.length}/6</span>
      </div>

      <div className="flex gap-3 mt-2 min-h-[320px] max-h-[420px]">
        {/* Sol Sütun - Kanıt Kaynakları / Sekmeler */}
        <div className="w-1/3 flex flex-col gap-2 border-r border-slate-800 pr-3 overflow-y-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-left text-xs p-3 rounded-md cursor-pointer border font-semibold transition-all shadow-sm ${activeTab === tab ? 'bg-indigo-900 border-indigo-500 text-white hover:bg-indigo-850' : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-850'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Sağ Sütun - Satırlar / Kanıtlar */}
        <div className="w-2/3 bg-slate-950 p-3 overflow-y-auto flex flex-col gap-1.5 border border-slate-800 rounded-lg shadow-inner">
          {(step.sources[activeTab] || []).map((line, idx) => {
            const isCollected = collectedClues.includes(line);
            return (
              <div
                key={idx}
                onClick={() => handleClueClick(line)}
                className={`text-xs p-2.5 border rounded-md cursor-pointer transition-all font-mono leading-relaxed shadow-sm ${isCollected ? 'border-emerald-500 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-950/40' : 'border-slate-850 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:scale-[1.01]'}`}
              >
                {isCollected ? '✅ ' : '📌 '} {line}
              </div>
            );
          })}
        </div>
      </div>

      {/* Alt Bölüm - Kanıt Panosu ve Hipotezler */}
      <div className="mt-4 bg-slate-900 border border-slate-700 p-4 rounded-lg shadow-md">
        <h4 className="text-sm font-extrabold text-indigo-300 mb-3 tracking-wide uppercase">📋 Evidence Board</h4>
        <div className="flex flex-col gap-1.5 max-h-[160px] min-h-[80px] overflow-y-auto p-1.5 bg-slate-950/40 border border-slate-850 rounded">
          {collectedClues.map((clue, idx) => (
            <div key={idx} className="flex justify-between items-center text-xs bg-slate-950 p-2.5 border border-slate-850 text-slate-200 rounded-md shadow-sm">
              <span className="truncate w-11/12">{clue}</span>
              <button 
                onClick={() => handleClueClick(clue)} 
                className="text-red-400 hover:text-red-300 font-extrabold cursor-pointer ml-2 hover:scale-110 active:scale-90 transition-all font-mono"
                title="Remove Evidence"
              >
                ✕
              </button>
            </div>
          ))}
          {collectedClues.length === 0 && (
            <span className="text-xs text-slate-500 italic text-center py-4 block my-auto">Click rows from the left tabs to collect evidence here.</span>
          )}
        </div>

        {collectedClues.length >= 2 && (
          <div className="mt-4 border-t border-slate-800 pt-4">
            <span className="text-xs text-amber-400 block mb-3 font-extrabold tracking-wider uppercase">Choose Final Hypothesis:</span>
            <div className="flex flex-col gap-2">
              {step.hypotheses.map((h, idx) => (
                <button
                  key={idx}
                  onClick={() => handleHypothesis(h.correct)}
                  className="text-xs text-left bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-600 p-3 text-slate-200 rounded-md font-semibold transition-all shadow-sm cursor-pointer hover:scale-[1.01]"
                >
                  {h.text}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ConveyorAyiklamaGame({
  step,
  taskId,
  onAdvance,
  onChangeSatisfaction,
}: {
  step: TaskStepConveyor;
  taskId: string;
  onAdvance: (taskId: string) => void;
  onChangeSatisfaction?: (delta: number) => void;
}) {
  const [shuffledItems] = useState(() => [...step.items].sort(() => Math.random() - 0.5));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [posX, setPosX] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');

  useEffect(() => {
    if (gameState === 'win') {
      const total = correctCount + wrongCount + missedCount;
      const accuracy = total > 0 ? correctCount / total : 0;
      if (accuracy < 0.6) {
        onChangeSatisfaction && onChangeSatisfaction(-10);
      } else if (accuracy >= 0.85) {
        onChangeSatisfaction && onChangeSatisfaction(5);
      }
    }
  }, [gameState]);

  const currentItem = shuffledItems[currentIndex];
  const speed = step.speedMs ? step.speedMs / 45 : 80;

  useEffect(() => {
    if (gameState !== 'playing' || !currentItem) return;

    const interval = setInterval(() => {
      setPosX((prev) => {
        if (prev >= 90) {
          playSound('hit');
          setMissedCount((m) => m + 1);
          handleNextCard();
          return 0;
        }
        return prev + 2;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [currentIndex, gameState]);

  const handleNextCard = () => {
    setPosX(0);
    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (next >= shuffledItems.length) {
        setGameState('win');
      }
      return next;
    });
  };

  const handleSort = (station: string) => {
    if (gameState !== 'playing') return;

    if (currentItem.station === station) {
      playSound('coin');
      setCorrectCount((c) => c + 1);
    } else {
      playSound('hit');
      setWrongCount((w) => w + 1);
    }

    handleNextCard();
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🎉 Conveyor Complete!</p>
        <p className="pc-feedback-note">Correct: {correctCount} | Wrong: {wrongCount} | Missed: {missedCount}</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text"> Requirement Factory (Conveyor Belt)</span>
        <div className="game-stats">
          <span className="game-stat-item">✅ {correctCount}</span>
          <span className="game-stat-item">❌ {wrongCount}</span>
          <span className="game-stat-item">⏭ {missedCount}</span>
        </div>
      </div>

      <p className="pc-ordering-hint text-center mb-6">
        Route each moving requirement to the correct station before it reaches the end.
      </p>

      <div className="w-full h-24 bg-slate-950 border-y-4 border-indigo-900/50 relative overflow-hidden flex items-center mb-6 rounded">
        <div className="absolute inset-0 bg-repeat-x opacity-10" style={{ backgroundImage: 'linear-gradient(90deg, ' + '#' + '333 50%, transparent 50%)', backgroundSize: '20px 100%' }} />
        {currentItem && (
          <div
            className="absolute bg-indigo-950 border-2 border-indigo-500 py-2 px-3 text-center select-none shadow-md rounded flex items-center justify-center"
            style={{ left: `${posX}%`, width: '240px', minHeight: '60px', transition: 'left 0.1s linear' }}
          >
            <span className="text-xs font-bold text-white leading-snug block">{currentItem.text}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 justify-center">
        {step.stations.map((st) => (
          <button
            key={st}
            onClick={() => handleSort(st)}
            className="bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 font-bold text-xs py-3 px-4 rounded cursor-pointer transition-colors w-1/3 text-center"
          >
            {st}
          </button>
        ))}
      </div>
    </div>
  );
}

function MazeGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepMaze;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'win'>('playing');

  const currentQ = step.questions[questionIdx];

  const handleOption = (idx: number) => {
    if (idx === currentQ.correct) {
      playSound('coin');
      setCorrectCount((c) => c + 1);
    } else {
      playSound('hit');
      setWrongCount((w) => w + 1);
      alert('Wrong gate. Dead end. Go back and choose the right path.');
    }

    const nextIdx = questionIdx + 1;
    if (nextIdx >= step.questions.length) {
      playSound('powerup');
      setGameState('win');
    } else {
      setQuestionIdx(nextIdx);
    }
  };

  if (gameState === 'win') {
    const total = correctCount + wrongCount;
    const success = correctCount >= total * 0.6;
    return (
      <div className={`pc-feedback text-center py-10 ${success ? 'pc-feedback-correct' : 'pc-feedback-wrong'}`}>
        <p className="pc-feedback-title">{success ? '🌀 Maze Escaped!' : '🚨 Lost in the Maze!'}</p>
        <p className="pc-feedback-note">Correct Choices: {correctCount} | Dead Ends: {wrongCount}</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        {success ? (
          <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
            Continue →
          </button>
        ) : (
          <button className="pc-retry-btn mt-4 cursor-pointer" onClick={() => { setQuestionIdx(0); setCorrectCount(0); setWrongCount(0); setGameState('playing'); }}>
            Try Again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🌀 Architecture Decision Maze</span>
        <span className="game-stat-item">Junction: {questionIdx + 1}/{step.questions.length}</span>
      </div>

      <div className="text-center my-6 flex items-center justify-center gap-4 bg-slate-900/50 p-4 border border-slate-800 rounded">
        <span className="text-3xl">🧑‍💻</span>
        <span className="text-xs text-slate-400 font-mono">=== MAZE JUNCTION ===</span>
        <span className="text-3xl">🚪</span>
      </div>

      <div className="bg-slate-950 border border-slate-800 p-4 text-center rounded">
        <h4 className="text-xs font-bold text-indigo-400 mb-4">{currentQ.q}</h4>
        <div className="flex gap-2">
          {currentQ.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleOption(idx)}
              className="flex-1 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-bold p-3 rounded cursor-pointer transition-colors"
            >
              🚪 {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RecipeGame({
  step,
  taskId,
  onAdvance,
  onChangeSatisfaction,
}: {
  step: TaskStepRecipe;
  taskId: string;
  onAdvance: (taskId: string) => void;
  onChangeSatisfaction?: (delta: number) => void;
}) {
  const [cauldron, setCauldron] = useState<Array<{ name: string; slot: string }>>([]);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'win' | 'fail'>('playing');

  const handleAddIngredient = (ing: { name: string; slot: string }) => {
    if (gameState !== 'playing') return;

    const isIncompatible = step.incompatible.some(
      (pair) =>
        (pair[0] === ing.name && cauldron.some((c) => c.name === pair[1])) ||
        (pair[1] === ing.name && cauldron.some((c) => c.name === pair[0]))
    );

    if (isIncompatible) {
      playSound('hit');
      const nextLives = lives - 1;
      setLives(nextLives);
      alert(`💥 CAULDRON EXPLODED! ${ing.name} is incompatible with the components in the cauldron.`);
      if (nextLives <= 0) {
        playSound('explosion');
        setGameState('fail');
        onChangeSatisfaction && onChangeSatisfaction(-15);
      } else {
        onChangeSatisfaction && onChangeSatisfaction(-4);
      }
      return;
    }

    playSound('coin');
    setCauldron((prev) => {
      const filtered = prev.filter((item) => item.slot !== ing.slot);
      return [...filtered, ing];
    });
  };

  const handleRemoveIngredient = (slot: string) => {
    if (gameState !== 'playing') return;
    playSound('hit');
    setCauldron((prev) => prev.filter((item) => item.slot !== slot));
  };

  const handleBuild = () => {
    playSound('powerup');
    setGameState('win');
  };

  const handleRestart = () => {
    setCauldron([]);
    setLives(3);
    setGameState('playing');
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">🧪 Technology Stack Ready!</p>
        <p className="pc-feedback-note">You completed a working, secure, compatible technology recipe.</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  if (gameState === 'fail') {
    return (
      <div className="pc-feedback pc-feedback-wrong text-center py-10">
        <p className="pc-feedback-title">💥 Cauldron Burned Out!</p>
        <p className="pc-feedback-text">Incompatible components exploded the cauldron and crashed the system.</p>
        <button className="pc-retry-btn mt-6 cursor-pointer" onClick={handleRestart}>
          Try Again
        </button>
      </div>
    );
  }

  const allSlotsFilled = step.requiredSlots.every((slot) =>
    cauldron.some((item) => item.slot === slot)
  );

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🧪 Technology Stack Alchemy</span>
        <span className="game-stat-item">Can: <span className="text-red-500 font-bold">{'❤️'.repeat(lives)}</span></span>
      </div>

      <p className="pc-ordering-hint text-center mb-4">
        Choose compatible components from the shelf and place them into the correct cauldron slots to build <b>{step.target}</b>.
      </p>

      <div className="flex gap-4 mt-2">
        {/* Raf - Sol Sütun */}
        <div className="w-1/2 bg-slate-900 p-4 border border-slate-700 max-h-[380px] min-h-[300px] overflow-y-auto flex flex-col gap-2 rounded shadow-lg">
          <span className="text-xs text-indigo-300 font-extrabold block mb-2 tracking-wider">🧪 SHELF (COMPONENTS)</span>
          {step.ingredients.map((ing, idx) => {
            const isUsed = cauldron.some((c) => c.name === ing.name);
            return (
              <button
                key={idx}
                disabled={isUsed}
                onClick={() => handleAddIngredient(ing)}
                className={`text-left text-xs p-3 font-semibold border rounded-md cursor-pointer transition-all ${isUsed ? 'border-slate-800 bg-slate-950 text-slate-600' : 'border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-850 hover:border-slate-500 hover:scale-[1.01] active:scale-95'}`}
              >
                {ing.name}
              </button>
            );
          })}
        </div>

        {/* Kazan - Sağ Sütun */}
        <div className="w-1/2 bg-slate-950 border border-slate-800 p-4 rounded-lg flex flex-col gap-2.5 max-h-[380px] min-h-[300px] overflow-y-auto shadow-lg">
          <span className="text-xs text-emerald-400 font-extrabold block mb-2 tracking-wider">🔮 KAZAN (SLOTLAR)</span>
          {step.requiredSlots.map((slot) => {
            const placed = cauldron.find((c) => c.slot === slot);
            return (
              <div key={slot} className="flex justify-between items-center text-xs border border-slate-800 p-3 bg-slate-900 rounded-md shadow-sm">
                <span className="text-slate-400 font-mono font-bold tracking-wide">{slot}:</span>
                {placed ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-400 font-extrabold">{placed.name}</span>
                    <button 
                      onClick={() => handleRemoveIngredient(slot)} 
                      className="text-red-400 hover:text-red-300 font-bold font-mono cursor-pointer ml-1 hover:scale-110 active:scale-90 transition-all"
                      title="Remove from Cauldron"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <span className="text-slate-600 italic">Empty</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {allSlotsFilled && (
        <button
          onClick={handleBuild}
          className="w-full mt-4 py-3 bg-emerald-700 hover:bg-emerald-600 border border-emerald-500 text-white text-xs font-bold shadow-pixel cursor-pointer transition-colors"
        >
          🧪 Sistemi Kur!
        </button>
      )}
    </div>
  );
}

function TimelineSprintGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepTimeline;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  const [sprints, setSprints] = useState<Record<number, Array<{ name: string; sp: number; priority: number }>>>({
    1: [],
    2: [],
    3: [],
  });
  const [backlog, setBacklog] = useState(() => [...step.stories]);
  const [gameState, setGameState] = useState<'playing' | 'win'>('playing');

  const getSprintTotalSp = (idx: number) => {
    return (sprints[idx] || []).reduce((sum, item) => sum + item.sp, 0);
  };

  const handleAddToSprint = (story: { name: string; sp: number; priority: number }, sprintIdx: number) => {
    playSound('coin');
    setBacklog((prev) => prev.filter((s) => s.name !== story.name));
    setSprints((prev) => ({
      ...prev,
      [sprintIdx]: [...(prev[sprintIdx] || []), story],
    }));
  };

  const handleRemoveFromSprint = (story: { name: string; sp: number; priority: number }, sprintIdx: number) => {
    playSound('hit');
    setSprints((prev) => ({
      ...prev,
      [sprintIdx]: (prev[sprintIdx] || []).filter((s) => s.name !== story.name),
    }));
    setBacklog((prev) => [...prev, story]);
  };

  const handleCheck = () => {
    if (backlog.length > 0) {
      alert('You must plan every user story in the Product Backlog.');
      return;
    }

    const overflow = [1, 2, 3].some(
      (idx) => getSprintTotalSp(idx) > step.sprintCapacity
    );

    if (overflow) {
      playSound('hit');
      alert('One sprint exceeded capacity. The team should not burn out.');
      return;
    }

    playSound('powerup');
    setGameState('win');
  };

  if (gameState === 'win') {
    return (
      <div className="pc-feedback pc-feedback-correct text-center py-10">
        <p className="pc-feedback-title">📅 Sprint Plan Approved!</p>
        <p className="pc-feedback-note">You distributed the backlog across sprints according to velocity and team capacity.</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
          Continue →
        </button>
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">📅 Sprint Planlama (Scrum)</span>
      </div>

      <div className="flex gap-4 mt-2">
        {/* Product Backlog - Sol Sütun */}
        <div className="w-1/2 bg-slate-900 border border-slate-700 p-4 max-h-[420px] min-h-[340px] overflow-y-auto rounded shadow-lg">
          <span className="text-xs text-indigo-300 font-extrabold block mb-2 tracking-wider">📋 PRODUCT BACKLOG</span>
          <div className="flex flex-col gap-2">
            {backlog.map((story, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs bg-slate-950 p-3 border border-slate-800 rounded-md hover:border-slate-700 transition-colors shadow-sm">
                <span className="font-medium text-slate-200 truncate w-3/5" title={story.name}>
                  {story.name} <strong className="text-indigo-400 font-bold ml-1">({story.sp} SP)</strong>
                </span>
                <div className="flex gap-1">
                  {[1, 2, 3].map((sprintI) => (
                    <button
                      key={sprintI}
                      onClick={() => handleAddToSprint(story, sprintI)}
                      className="bg-indigo-900/80 hover:bg-indigo-700 border border-indigo-500/30 hover:border-indigo-400 text-white font-extrabold px-2.5 py-1.5 rounded cursor-pointer text-2xs hover:scale-105 active:scale-95 transition-all"
                    >
                      S{sprintI}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {backlog.length === 0 && <span className="text-xs text-slate-500 italic text-center py-4">Product Backlog is empty. All work is planned.</span>}
          </div>
        </div>

        {/* Sprintler - Sağ Sütun */}
        <div className="w-1/2 flex flex-col gap-3">
          {[1, 2, 3].map((sprintI) => {
            const totalSp = getSprintTotalSp(sprintI);
            const isOver = totalSp > step.sprintCapacity;
            return (
              <div key={sprintI} className={`bg-slate-950 border p-4 rounded-lg shadow-md transition-all ${isOver ? 'border-red-500 bg-red-950/20' : 'border-slate-850 bg-slate-950/40 hover:bg-slate-950'}`}>
                <div className="flex justify-between text-xs font-extrabold text-slate-200 mb-2 tracking-wide">
                  <span>Sprint {sprintI}</span>
                  <span className={isOver ? 'text-red-500 font-black animate-pulse' : 'text-emerald-400 font-bold'}>
                    {totalSp}/{step.sprintCapacity} SP
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[60px] max-h-[110px] overflow-y-auto p-1.5 bg-slate-900/30 border border-slate-900/60 rounded">
                  {(sprints[sprintI] || []).map((story, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-200 text-2xs px-2.5 py-1 rounded-md font-semibold transition-colors shadow-sm">
                      <span className="truncate" style={{ maxWidth: '140px' }} title={story.name}>{story.name}</span>
                      <button 
                        onClick={() => handleRemoveFromSprint(story, sprintI)} 
                        className="text-red-400 hover:text-red-300 font-extrabold cursor-pointer hover:scale-110 active:scale-90 transition-all ml-1"
                        title="Remove from Sprint"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {(sprints[sprintI] || []).length === 0 && (
                    <span className="text-2xs text-slate-600 italic self-center mx-auto">No work added yet</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button onClick={handleCheck} className="w-full mt-4 py-2 bg-indigo-700 hover:bg-indigo-600 border border-indigo-400 text-white text-xs font-bold shadow-pixel cursor-pointer">
        ✓ Confirm Plan
      </button>
    </div>
  );
}

function TetrisLayersGame({
  step,
  taskId,
  onAdvance,
}: {
  step: TaskStepTetrisLayers;
  taskId: string;
  onAdvance: (taskId: string) => void;
}) {
  const [shuffledBlocks] = useState(() => [...step.blocks].sort(() => Math.random() - 0.5));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'win'>('playing');

  const currentBlock = shuffledBlocks[currentIdx];

  const handlePlace = (layer: string) => {
    if (layer === currentBlock.layer) {
      playSound('coin');
      setCorrectCount((c) => c + 1);
    } else {
      playSound('hit');
      setWrongCount((w) => w + 1);
      alert(`💥 WRONG LAYER! ${currentBlock.name} belongs in the ${currentBlock.layer} layer.`);
    }

    const nextIdx = currentIdx + 1;
    if (nextIdx >= shuffledBlocks.length) {
      playSound('powerup');
      setGameState('win');
    } else {
      setCurrentIdx(nextIdx);
    }
  };

  if (gameState === 'win') {
    const total = correctCount + wrongCount;
    const success = correctCount >= total * 0.6;
    return (
      <div className={`pc-feedback text-center py-10 ${success ? 'pc-feedback-correct' : 'pc-feedback-wrong'}`}>
        <p className="pc-feedback-title">{success ? '🎮 Tetris Complete!' : '🚨 Architecture Collapsed!'}</p>
        <p className="pc-feedback-note">Correct Placements: {correctCount} | Wrong: {wrongCount}</p>
        <p className="pc-feedback-text my-4 italic">💡 {step.learningNote}</p>
        {success ? (
          <button className="pc-continue-btn cursor-pointer" onClick={() => onAdvance(taskId)}>
            Continue →
          </button>
        ) : (
          <button className="pc-retry-btn mt-4 cursor-pointer" onClick={() => { setCurrentIdx(0); setCorrectCount(0); setWrongCount(0); setGameState('playing'); }}>
            Try Again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="game-container-box">
      <div className="game-header-bar">
        <span className="game-title-text">🎮 Layered Architecture Tetris</span>
        <span className="game-stat-item">Blok: {currentIdx + 1}/{shuffledBlocks.length}</span>
      </div>

      {currentBlock && (
        <div className="bg-slate-900 border border-slate-700 p-4 text-center my-4 rounded flex flex-col items-center justify-center animate-bounce">
          <span className="text-lg">📦</span>
          <span className="text-xs font-bold text-white mt-1">{currentBlock.name}</span>
        </div>
      )}

      <div className="flex flex-col gap-2 mt-2">
        {step.layers.map((layer) => (
          <button
            key={layer}
            onClick={() => handlePlace(layer)}
            className="bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold p-3 rounded cursor-pointer transition-colors flex justify-between items-center"
          >
            <span>🚪 {layer} Layer</span>
            <span className="text-3xs text-slate-500 font-mono">← Place</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── ANA MODAL (PcTaskModal) ──────────────────────────────────────────────────
export function PcTaskModal({ activePcTasks, onAdvanceTask, onLeave, onChangeSatisfaction }: PcTaskModalProps) {
  return (
    <div className="pc-modal-backdrop">
      <div className="pc-modal">
        {/* Monitör çerçevesi */}
        <div className="pc-monitor">
          {/* Ekran */}
          <div className="pc-screen">
            {/* Başlık çubuğu */}
            <div className="pc-screen-titlebar">
              <span className="pc-screen-dot pc-dot-red" />
              <span className="pc-screen-dot pc-dot-yellow" />
              <span className="pc-screen-dot pc-dot-green" />
              <span className="pc-screen-title">💼 Project Management System - Interactive Task Arena</span>
            </div>

            {/* İçerik */}
            <div className="pc-screen-content">
              {activePcTasks.length > 0 ? (
                <section className="pc-section">
                  <h3 className="pc-section-title">⚡ Active Tasks</h3>
                  {activePcTasks.map((entry) => {
                    const step = entry.task.steps[entry.currentStepIndex];
                    if (!step) return null;

                    // Görev tipine ve başlığına göre doğru oyunu seç
                    const isSystemTower = entry.task.id.includes('system_tower');
                    const isSorting = step.type === 'matching' && !isSystemTower && (
                      entry.task.id.includes('req') || 
                      entry.task.id.includes('concept') || 
                      entry.task.id.includes('design')
                    );
                    const isBugSmasher = step.type === 'matching' && !isSystemTower && (entry.task.id.includes('testing') || entry.task.id.includes('class_diagram'));
                    const isNodeLinker = step.type === 'matching' && !isSystemTower && !isSorting && !isBugSmasher;
                    const isConveyor = step.type === 'ordering' && !entry.task.id.includes('sprint') && !entry.task.id.includes('system_tower');
                    const isMemoryGame = step.type === 'memory';
                    const isWiringGame = step.type === 'wiring';
                    const isMinesweeper = step.type === 'minesweeper';
                    const isPipeGame = step.type === 'pipe';

                    const isCrossword = step.type === 'crossword';
                    const isBalanceBeam = step.type === 'balance_beam';
                    const isAuction = step.type === 'auction';
                    const isDetective = step.type === 'detective';
                    const isConveyorAyiklama = step.type === 'conveyor';
                    const isMaze = step.type === 'maze';
                    const isRecipe = step.type === 'recipe';
                    const isTimelineSprint = step.type === 'timeline';
                    const isTetrisLayers = step.type === 'tetris_layers';

                    return (
                      <div key={entry.task.id} className="pc-task-card pc-task-active">
                        <div className="pc-task-top">
                          <span className="pc-task-name">{entry.task.title}</span>
                          <span className="pc-task-score">+{entry.task.outcome.score}p</span>
                        </div>
                        <p className="pc-task-desc">{entry.task.description}</p>
                        <div className="pc-task-learning">💡 {entry.task.learning}</div>




                        {/* İnteraktif Mini-Oyunlar */}
                        {isSystemTower && (
                          <SystemTowerGame
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isMinesweeper && (
                          <MinesweeperGame
                            step={step as TaskStepMinesweeper}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isSorting && (
                          <RequirementSortingGame
                            step={step as TaskStepMatching}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isNodeLinker && (
                          <GoldMinerGame
                            step={step as TaskStepMatching}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isConveyor && (
                          <ConveyorAssemblyGame
                            step={step as TaskStepOrdering}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isBugSmasher && (
                          <BugSmasherArcade
                            step={step as TaskStepMatching}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isMemoryGame && (
                          <MemoryCardGame
                            step={step as TaskStepMemory}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isWiringGame && (
                          <WireConnectGame
                            step={step as TaskStepWiring}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isPipeGame && (
                          <PipeGame
                            step={step as TaskStepPipe}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}

                        {/* Yeni mini oyunlar */}
                        {isCrossword && (
                          <CrosswordGame
                            step={step as TaskStepCrossword}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                            onChangeSatisfaction={onChangeSatisfaction}
                          />
                        )}
                        {isBalanceBeam && (
                          <BalanceBeamGame
                            step={step as TaskStepBalanceBeam}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                            onChangeSatisfaction={onChangeSatisfaction}
                          />
                        )}
                        {isAuction && (
                          <AuctionGame
                            step={step as TaskStepAuction}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                            onChangeSatisfaction={onChangeSatisfaction}
                          />
                        )}
                        {isDetective && (
                          <DetectiveGame
                            step={step as TaskStepDetective}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                            onChangeSatisfaction={onChangeSatisfaction}
                          />
                        )}
                        {isConveyorAyiklama && (
                          <ConveyorAyiklamaGame
                            step={step as TaskStepConveyor}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                            onChangeSatisfaction={onChangeSatisfaction}
                          />
                        )}
                        {isMaze && (
                          <MazeGame
                            step={step as TaskStepMaze}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isRecipe && (
                          <RecipeGame
                            step={step as TaskStepRecipe}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                            onChangeSatisfaction={onChangeSatisfaction}
                          />
                        )}
                        {isTimelineSprint && (
                          <TimelineSprintGame
                            step={step as TaskStepTimeline}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                        {isTetrisLayers && (
                          <TetrisLayersGame
                            step={step as TaskStepTetrisLayers}
                            taskId={entry.task.id}
                            onAdvance={onAdvanceTask}
                          />
                        )}
                      </div>
                    );
                  })}
                </section>
              ) : (
                <div className="pc-empty">
                  <p>📭 There are no tasks to do on the computer right now.</p>
                  <p className="pc-empty-sub">Talk to office NPCs to continue the training tasks.</p>
                </div>
              )}
            </div>
          </div>

          {/* Monitör ayağı */}
          <div className="pc-monitor-stand" />
        </div>

        {/* Çıkış ipucu */}
        <div className="pc-leave-hint">
          <button className="pc-leave-btn" onClick={onLeave}>
            ⬆ Bilgisayardan Kalk <kbd>ESC</kbd>
          </button>
        </div>
      </div>
    </div>
  );
}
