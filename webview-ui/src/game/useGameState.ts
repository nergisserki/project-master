import { useCallback, useEffect, useState } from 'react';

import {
  ALL_NPC_IDS,
  DAY_CYCLE,
  getTaskById,
  getTooltipForTask,
  NPC_IDS,
  TASKS,
  type NpcId,
  type TaskDefinition,
  type TaskStatus,
} from './gameData.js';
import { vscode } from '../vscodeApi.js';
import { isBrowserRuntime } from '../runtime.js';

export interface GameMetrics {
  time: number;
  budget: number;
  customerSatisfaction: number;
  score: number;
}

export interface TaskEntry {
  task: TaskDefinition;
  status: TaskStatus;
  currentStepIndex: number;
}

export interface ActiveToast {
  id: string;
  message: string;
  expiresAt: number;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  completedTasks: number;
  date: string;
}

export const DAY_TASKS: Record<number, string[]> = {
  1: ['ch2_req_func', 'ch2_req_nonfunc', 'ch2_scenario_req', 'ch2_req_conveyor'],
  2: ['ch2_usecase_modeling', 'ch2_process_cleanup', 'ch2_testing_stages'],
  3: ['ch3_erd_design', 'ch3_sequence_diagram', 'ch3_state_machine'],
  4: ['ch4_class_diagram', 'ch4_oop_crossword'],
  5: ['ch5_architecture_maze', 'ch3_system_tower', 'ch6_layered_tetris'],
  6: ['ch6_iron_triangle', 'ch6_resource_auction', 'ch7_agile_sprint'],
  7: ['ch8_tech_stack_recipe', 'ch8_system_detective'],
};

const LEADERBOARD_KEY = 'sa_game_leaderboard';
const MISSED_TASK_SATISFACTION_PENALTY = 10;
const COMPLETED_DAY_SATISFACTION_BONUS = DAY_CYCLE.day_end.metrics_update.customer_satisfaction;
const MAX_DAY = Math.max(...Object.keys(DAY_TASKS).map(Number));

// ── CSV helpers ─────────────────────────────────────────────────────────────

const CSV_HEADER = 'name,score,completedTasks,date';

export function leaderboardToCsv(entries: LeaderboardEntry[]): string {
  const rows = entries.map(
    (e) =>
      `${e.name.replace(/,/g, ' ')},${e.score.toString()},${e.completedTasks.toString()},${e.date}`,
  );
  return [CSV_HEADER, ...rows].join('\n');
}

export function leaderboardFromCsv(csv: string): LeaderboardEntry[] {
  const lines = csv.split('\n').filter(Boolean);
  if (lines.length < 2) return [];
  return lines
    .slice(1) // skip header
    .map((line) => {
      const parts = line.split(',');
      if (parts.length < 4) return null;
      const [name, scoreStr, completedStr, ...dateParts] = parts;
      return {
        name: name ?? '',
        score: parseInt(scoreStr ?? '0', 10) || 0,
        completedTasks: parseInt(completedStr ?? '0', 10) || 0,
        date: dateParts.join(','),
      } satisfies LeaderboardEntry;
    })
    .filter((e): e is LeaderboardEntry => e !== null);
}

// ── Leaderboard persistence ──────────────────────────────────────────────────

function loadLeaderboard(): LeaderboardEntry[] {
  // In browser (Vite dev), fall back to localStorage
  if (isBrowserRuntime) {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as LeaderboardEntry[];
    } catch {
      return [];
    }
  }
  // In VS Code extension, the extension sends leaderboardLoaded on startup.
  // Return empty for now; the hook in useExtensionMessages will populate it.
  return [];
}

function saveLeaderboardEntries(entries: LeaderboardEntry[]) {
  const sorted = [...entries].sort((a, b) => b.score - a.score).slice(0, 50);
  if (isBrowserRuntime) {
    // Browser dev mode: persist to localStorage as JSON
    try {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(sorted));
    } catch {
      // ignore
    }
  } else {
    // VS Code extension mode: persist to ~/.pixel-agents/leaderboard.csv
    const csv = leaderboardToCsv(sorted);
    vscode.postMessage({ type: 'saveLeaderboard', csv });
  }
}

function buildInitialTaskEntries(): TaskEntry[] {
  return TASKS.map((task) => ({
    task,
    status: DAY_TASKS[1].includes(task.id) ? 'active' : 'locked',
    currentStepIndex: 0,
  }));
}

function clampPct(value: number) {
  return Math.max(0, Math.min(100, value));
}

const INITIAL_METRICS: GameMetrics = {
  time: 0,
  budget: 100,
  customerSatisfaction: 50,
  score: 0,
};

export function useGameState() {
  const [metrics, setMetrics] = useState<GameMetrics>(INITIAL_METRICS);
  const [taskEntries, setTaskEntries] = useState<TaskEntry[]>(buildInitialTaskEntries);
  const [currentDay, setCurrentDay] = useState(1);
  const [isTaskPanelOpen, setIsTaskPanelOpen] = useState(false);
  const [activeDialogueNpc, setActiveDialogueNpc] = useState<NpcId | null>(null);
  const [dayCyclePhase, setDayCyclePhase] = useState<'idle' | 'day_start' | 'day_end'>('day_start');
  const [activeToast, setActiveToast] = useState<ActiveToast | null>(null);
  const [isAtPc, setIsAtPc] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(loadLeaderboard);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isNameModalOpen, setIsNameModalOpen] = useState(true);
  const [lastTalkedTaskId, setLastTalkedTaskId] = useState<string | null>(null);
  const [gameOverReason, setGameOverReason] = useState<string | null>(null);

  const currentDayTaskIds = DAY_TASKS[currentDay] ?? [];
  const currentDayTaskEntries = taskEntries.filter((e) => currentDayTaskIds.includes(e.task.id));
  const currentDayTaskCount = currentDayTaskEntries.length;
  const currentDayCompletedCount = currentDayTaskEntries.filter((e) => e.status === 'completed').length;
  const currentDayIncompleteCount = Math.max(0, currentDayTaskCount - currentDayCompletedCount);
  const isCurrentDayComplete =
    currentDayTaskCount > 0 && currentDayCompletedCount === currentDayTaskCount;
  const missedTaskSatisfactionPenalty =
    currentDayIncompleteCount * MISSED_TASK_SATISFACTION_PENALTY;
  const completedTaskIds = new Set(
    taskEntries.filter((e) => e.status === 'completed').map((e) => e.task.id),
  );

  const showToast = useCallback((message: string) => {
    setActiveToast({
      id: Math.random().toString(),
      message,
      expiresAt: Date.now() + 6000,
    });
  }, []);

  const saveToLeaderboard = useCallback(
    (currentMetrics: GameMetrics, completedCount: number, name: string) => {
      if (!name) return;
      const entry: LeaderboardEntry = {
        name,
        score: currentMetrics.score,
        completedTasks: completedCount,
        date: new Date().toLocaleDateString('en-US'),
      };
      setLeaderboard((prev) => {
        const updated = [...prev, entry].sort((a, b) => b.score - a.score).slice(0, 50);
        saveLeaderboardEntries(updated);
        return updated;
      });
    },
    [],
  );

  useEffect(() => {
    if (metrics.customerSatisfaction > 0 || gameOverReason) return;
    setIsAtPc(false);
    setIsTaskPanelOpen(false);
    setActiveDialogueNpc(null);
    setDayCyclePhase('idle');
    setGameOverReason('Customer satisfaction reached 0. The project was cancelled.');
  }, [metrics.customerSatisfaction, gameOverReason]);

  useEffect(() => {
    if (!activeToast) return;
    const remaining = activeToast.expiresAt - Date.now();
    if (remaining <= 0) {
      setActiveToast(null);
      return;
    }
    const timer = setTimeout(() => setActiveToast(null), remaining);
    return () => clearTimeout(timer);
  }, [activeToast]);

  const submitPlayerName = useCallback((name: string) => {
    setPlayerName(name.trim() || 'Anonymous');
    setIsNameModalOpen(false);
  }, []);

  const openLeaderboard = useCallback(() => {
    setIsLeaderboardOpen(true);
    setIsTaskPanelOpen(false);
    setActiveDialogueNpc(null);
  }, []);

  const closeLeaderboard = useCallback(() => {
    setIsLeaderboardOpen(false);
  }, []);

  const dismissToast = useCallback(() => {
    setActiveToast(null);
  }, []);

  const dismissDayStart = useCallback(() => {
    setDayCyclePhase('idle');
  }, []);

  const markGameOverIfNeeded = useCallback((nextSatisfaction: number) => {
    if (nextSatisfaction > 0) return false;
    setIsAtPc(false);
    setIsTaskPanelOpen(false);
    setActiveDialogueNpc(null);
    setDayCyclePhase('idle');
    setGameOverReason('Customer satisfaction reached 0. The project was cancelled.');
    return true;
  }, []);

  const finishTask = useCallback(
    (task: TaskDefinition, prevEntries: TaskEntry[], messagePrefix: string) => {
      const nextEntries = prevEntries.map((entry) =>
        entry.task.id === task.id
          ? { ...entry, status: 'completed' as TaskStatus, currentStepIndex: entry.task.steps.length }
          : entry,
      );

      const todayTaskIds = DAY_TASKS[currentDay] ?? [];
      const allCompletedToday = nextEntries
        .filter((entry) => todayTaskIds.includes(entry.task.id))
        .every((entry) => entry.status === 'completed');

      const otherActivePcTask = nextEntries.find(
        (entry) =>
          entry.task.id !== task.id &&
          entry.status === 'active' &&
          entry.currentStepIndex < entry.task.steps.length &&
          entry.task.steps[entry.currentStepIndex].type !== 'talk',
      );
      setLastTalkedTaskId(otherActivePcTask?.task.id ?? null);

      setMetrics((prev) => ({
        time: prev.time + task.outcome.time,
        budget: clampPct(prev.budget + task.outcome.budget),
        customerSatisfaction: clampPct(prev.customerSatisfaction + 8),
        score: prev.score + task.outcome.score,
      }));

      showToast(
        allCompletedToday
          ? `${messagePrefix}: ${task.title} (+${task.outcome.score} points). All tasks for today are complete; use the HUD to move to the next day.`
          : `${messagePrefix}: ${task.title} (+${task.outcome.score} points)`,
      );

      return nextEntries;
    },
    [currentDay, showToast],
  );

  const advanceTaskStep = useCallback(
    (taskId: string) => {
      if (gameOverReason) return;
      setTaskEntries((prev) => {
        const entry = prev.find((item) => item.task.id === taskId && item.status === 'active');
        if (!entry) return prev;

        const currentStep = entry.task.steps[entry.currentStepIndex];
        if (currentStep?.type === 'talk') {
          setLastTalkedTaskId(taskId);
        }

        const nextIndex = entry.currentStepIndex + 1;
        if (nextIndex >= entry.task.steps.length) {
          return finishTask(entry.task, prev, '✅ Task Completed');
        }

        return prev.map((item) =>
          item.task.id === taskId ? { ...item, currentStepIndex: nextIndex } : item,
        );
      });
    },
    [finishTask, gameOverReason],
  );

  const skipTask = useCallback(
    (taskId: string) => {
      if (gameOverReason) return;
      setTaskEntries((prev) => {
        const entry = prev.find((item) => item.task.id === taskId && item.status === 'active');
        if (!entry) return prev;
        return finishTask(entry.task, prev, '⏩ Task Auto-Completed');
      });
    },
    [finishTask, gameOverReason],
  );

  const completeTask = useCallback(
    (taskId: string) => {
      if (gameOverReason) return;
      const task = getTaskById(taskId);
      if (!task) return;
      setTaskEntries((prev) => finishTask(task, prev, '✅ Task Completed'));
      const tip = getTooltipForTask(taskId);
      if (tip) showToast(tip);
    },
    [finishTask, gameOverReason, showToast],
  );

  const startTask = useCallback((taskId: string) => {
    if (gameOverReason) return;
    setTaskEntries((prev) =>
      prev.map((entry) =>
        entry.task.id === taskId && entry.status === 'available'
          ? { ...entry, status: 'active' }
          : entry,
      ),
    );
    setActiveDialogueNpc(null);
  }, [gameOverReason]);

  const openDayEnd = useCallback(() => {
    if (gameOverReason) return;
    setIsAtPc(false);
    setDayCyclePhase('day_end');
  }, [gameOverReason]);

  const advanceDay = useCallback(() => {
    if (gameOverReason) return;

    const todayTaskIds = DAY_TASKS[currentDay] ?? [];
    const incompleteCount = taskEntries.filter(
      (entry) => todayTaskIds.includes(entry.task.id) && entry.status !== 'completed',
    ).length;
    const satisfactionDelta =
      incompleteCount > 0
        ? -(incompleteCount * MISSED_TASK_SATISFACTION_PENALTY)
        : COMPLETED_DAY_SATISFACTION_BONUS;

    const nextSatisfaction = clampPct(metrics.customerSatisfaction + satisfactionDelta);
    const completedCount = taskEntries.filter((entry) => entry.status === 'completed').length;
    saveToLeaderboard(metrics, completedCount, playerName);

    setMetrics((prev) => ({
      time: prev.time + Math.abs(DAY_CYCLE.day_end.metrics_update.time),
      budget: clampPct(prev.budget + DAY_CYCLE.day_end.metrics_update.budget),
      customerSatisfaction: nextSatisfaction,
      score: prev.score,
    }));

    if (markGameOverIfNeeded(nextSatisfaction)) {
      showToast(
        `⚠️ ${incompleteCount} missed task${incompleteCount === 1 ? '' : 's'} lowered customer satisfaction by ${Math.abs(satisfactionDelta)}%.`,
      );
      return;
    }

    if (currentDay >= MAX_DAY) {
      setDayCyclePhase('idle');
      showToast('🏆 You completed all days. You can view your result on the leaderboard.');
      return;
    }

    const nextDay = currentDay + 1;
    const tasksToUnlock = DAY_TASKS[nextDay] ?? [];
    setTaskEntries((prev) =>
      prev.map((entry) => {
        if (tasksToUnlock.includes(entry.task.id)) {
          return { ...entry, status: 'active' as TaskStatus };
        }
        if (entry.status !== 'completed') {
          return { ...entry, status: 'locked' as TaskStatus };
        }
        return entry;
      }),
    );

    setCurrentDay(nextDay);
    setLastTalkedTaskId(null);
    setDayCyclePhase('idle');
    setTimeout(() => {
      setDayCyclePhase((phase) => (phase === 'idle' ? 'day_start' : phase));
    }, 300);

    showToast(
      incompleteCount > 0
        ? `⚠️ ${incompleteCount} missed task${incompleteCount === 1 ? '' : 's'} lowered customer satisfaction by ${Math.abs(satisfactionDelta)}%.`
        : '🎉 All tasks for the day are complete. Customer satisfaction increased.',
    );
  }, [
    currentDay,
    gameOverReason,
    markGameOverIfNeeded,
    metrics,
    playerName,
    saveToLeaderboard,
    showToast,
    taskEntries,
  ]);

  const changeSatisfaction = useCallback((delta: number) => {
    setMetrics((prev) => ({
      ...prev,
      customerSatisfaction: clampPct(prev.customerSatisfaction + delta),
    }));
  }, []);

  const getActiveTalkTasks = useCallback(() => {
    if (gameOverReason) return [];
    const todayTasks = DAY_TASKS[currentDay] ?? [];
    return taskEntries
      .filter(
        (entry) =>
          entry.status === 'active' &&
          entry.currentStepIndex < entry.task.steps.length &&
          todayTasks.includes(entry.task.id) &&
          entry.task.steps[entry.currentStepIndex].type === 'talk',
      )
      .map((entry) => {
        const step = entry.task.steps[entry.currentStepIndex];
        return { taskId: entry.task.id, dialogueId: 'dialogueId' in step ? step.dialogueId : '' };
      });
  }, [currentDay, gameOverReason, taskEntries]);

  const getActivePcTasks = useCallback(() => {
    if (gameOverReason) return [];
    const todayTasks = DAY_TASKS[currentDay] ?? [];
    return taskEntries.filter(
      (entry) =>
        entry.status === 'active' &&
        entry.currentStepIndex < entry.task.steps.length &&
        entry.task.steps[entry.currentStepIndex].type !== 'talk' &&
        todayTasks.includes(entry.task.id) &&
        (entry.task.id === lastTalkedTaskId || !entry.task.steps.some((step) => step.type === 'talk')),
    );
  }, [currentDay, gameOverReason, lastTalkedTaskId, taskEntries]);

  const openDialogue = useCallback((npcId: NpcId) => {
    if (gameOverReason) return;
    setActiveDialogueNpc(npcId);
    setIsTaskPanelOpen(false);
  }, [gameOverReason]);

  const closeDialogue = useCallback(() => {
    setActiveDialogueNpc(null);
  }, []);

  const toggleTaskPanel = useCallback(() => {
    if (gameOverReason) return;
    setIsTaskPanelOpen((value) => !value);
    setActiveDialogueNpc(null);
  }, [gameOverReason]);

  const openPcTasks = useCallback(() => {
    if (gameOverReason) return;
    setIsAtPc(true);
    setIsTaskPanelOpen(false);
    setActiveDialogueNpc(null);
  }, [gameOverReason]);

  const closePcTasks = useCallback(() => {
    setIsAtPc(false);
  }, []);

  // Save current progress to leaderboard then reset all state to the main menu
  const returnToMainMenu = useCallback(() => {
    // Persist score
    const completedCount = taskEntries.filter((e) => e.status === 'completed').length;
    if (playerName) {
      const entry: LeaderboardEntry = {
        name: playerName,
        score: metrics.score,
        completedTasks: completedCount,
        date: new Date().toLocaleDateString('en-US'),
      };
      const updated = [entry, ...leaderboard]
        .sort((a, b) => b.score - a.score)
        .slice(0, 50);
      saveLeaderboardEntries(updated);
      setLeaderboard(updated);
    }
    // Reset all game state
    setMetrics(INITIAL_METRICS);
    setTaskEntries(buildInitialTaskEntries());
    setCurrentDay(1);
    setIsTaskPanelOpen(false);
    setActiveDialogueNpc(null);
    setDayCyclePhase('day_start');
    setActiveToast(null);
    setIsAtPc(false);
    setPlayerName('');
    setIsLeaderboardOpen(false);
    setIsNameModalOpen(true);
    setLastTalkedTaskId(null);
    setGameOverReason(null);
  }, [metrics, playerName, taskEntries, leaderboard]);

  // Called by the extension message handler when leaderboardLoaded is received
  const loadExternalLeaderboard = useCallback((entries: LeaderboardEntry[]) => {
    setLeaderboard((prev) => {
      // Merge: keep any locally earned entries, then override with file entries
      const merged = [...entries];
      return merged.sort((a, b) => b.score - a.score).slice(0, 50);
    });
  }, []);

  return {
    metrics,
    taskEntries,
    currentDay,
    isTaskPanelOpen,
    activeDialogueNpc,
    dayCyclePhase,
    activeToast,
    completedTaskIds,
    currentDayCompletedCount,
    currentDayTaskCount,
    currentDayIncompleteCount,
    missedTaskSatisfactionPenalty,
    isCurrentDayComplete,
    gameOverReason,
    isAtPc,
    isDay1TransitionOpen: false,
    closeDay1Transition: () => {},
    isDay2TransitionOpen: false,
    closeDay2Transition: () => {},
    playerName,
    leaderboard,
    isLeaderboardOpen,
    isNameModalOpen,
    submitPlayerName,
    openLeaderboard,
    closeLeaderboard,
    saveToLeaderboard,
    startTask,
    completeTask,
    advanceTaskStep,
    advanceDay,
    dismissDayStart,
    openDayEnd,
    openDialogue,
    closeDialogue,
    toggleTaskPanel,
    skipTask,
    lastTalkedTaskId,
    openPcTasks,
    closePcTasks,
    dismissToast,
    getActiveTalkTasks,
    getActivePcTasks,
    changeSatisfaction,
    npcCharacterIds: NPC_IDS,
    allNpcIds: ALL_NPC_IDS,
    loadExternalLeaderboard,
    returnToMainMenu,
  };
}

export type GameStateReturn = ReturnType<typeof useGameState>;
