/**
 * GameHUD.tsx
 * Game panel shown in the upper-right corner.
 */

import type { GameMetrics } from '../useGameState.js';

interface GameHUDProps {
  metrics: GameMetrics;
  currentDay: number;
  playerName: string;
  onEndDay: () => void;
  onToggleTaskPanel: () => void;
  onOpenLeaderboard: () => void;
  onReturnToMainMenu: () => void;
  isTaskPanelOpen: boolean;
  currentDayCompletedCount: number;
  currentDayTaskCount: number;
  isCurrentDayComplete: boolean;
}

export function GameHUD({
  metrics,
  currentDay,
  playerName,
  onEndDay,
  onToggleTaskPanel,
  onOpenLeaderboard,
  onReturnToMainMenu,
  isTaskPanelOpen,
  currentDayCompletedCount,
  currentDayTaskCount,
  isCurrentDayComplete,
}: GameHUDProps) {
  return (
    <div className="game-hud">
      {playerName && (
        <div className="hud-player-name">
          👤 <span>{playerName}</span>
        </div>
      )}

      <div className="hud-day">
        <span className="hud-label">📅 DAY</span>
        <span className="hud-value hud-day-num">{currentDay}</span>
      </div>

      <div className={`hud-day-progress ${isCurrentDayComplete ? 'hud-day-progress-ready' : ''}`}>
        <span>Day Tasks</span>
        <strong>{currentDayCompletedCount}/{currentDayTaskCount}</strong>
      </div>
      <p className="hud-day-hint">
        {isCurrentDayComplete
          ? 'All tasks are complete. You can move to the next day.'
          : 'You can end the day early; missed tasks lower customer satisfaction.'}
      </p>

      <div className="hud-divider" />

      <div className="hud-metrics">
        <HudMetric icon="⏱" label="Time" value={`${metrics.time}d`} color="var(--hud-time)" />
        <HudMetric
          icon="😊"
          label="Customer"
          value={`${metrics.customerSatisfaction}%`}
          color={
            metrics.customerSatisfaction >= 70
              ? 'var(--hud-good)'
              : metrics.customerSatisfaction >= 40
                ? 'var(--hud-warn)'
                : 'var(--hud-danger)'
          }
          bar
          barValue={metrics.customerSatisfaction}
          barMax={100}
        />
        <HudMetric icon="⭐" label="Score" value={String(metrics.score)} color="var(--hud-score)" />
      </div>

      <div className="hud-divider" />

      <div className="hud-actions">
        <button
          type="button"
          className={`hud-btn ${isTaskPanelOpen ? 'hud-btn-active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleTaskPanel();
          }}
          title="Task List"
        >
          📋 Tasks
        </button>
        <button
          type="button"
          className="hud-btn hud-btn-leaderboard"
          onClick={(e) => {
            e.stopPropagation();
            onOpenLeaderboard();
          }}
          title="Leaderboard"
        >
          🏆 Score
        </button>
        <button
          type="button"
          className={`hud-btn hud-btn-end-day ${isCurrentDayComplete ? 'hud-btn-ready' : 'hud-btn-early'}`}
          onClick={(e) => {
            e.stopPropagation();
            onEndDay();
          }}
          title={isCurrentDayComplete ? 'Move to the next day' : 'End the day with missing tasks'}
        >
          {isCurrentDayComplete ? '🚀 Next Day' : '🌙 End Day Early'}
        </button>
        <button
          type="button"
          className="hud-btn hud-btn-menu"
          onClick={(e) => {
            e.stopPropagation();
            onReturnToMainMenu();
          }}
          title="Save score and return to main menu"
        >
          🏠 Main Menu
        </button>
      </div>
    </div>
  );
}

interface HudMetricProps {
  icon: string;
  label: string;
  value: string;
  color: string;
  bar?: boolean;
  barValue?: number;
  barMax?: number;
}

function HudMetric({ icon, label, value, color, bar, barValue, barMax }: HudMetricProps) {
  const pct = bar && barMax ? Math.min(100, Math.max(0, ((barValue ?? 0) / barMax) * 100)) : 0;
  return (
    <div className="hud-metric">
      <span className="hud-metric-icon">{icon}</span>
      <div className="hud-metric-info">
        <span className="hud-metric-label">{label}</span>
        <span className="hud-metric-value" style={{ color }}>
          {value}
        </span>
        {bar && (
          <div className="hud-bar-bg">
            <div className="hud-bar-fill" style={{ width: `${pct}%`, background: color }} />
          </div>
        )}
      </div>
    </div>
  );
}
