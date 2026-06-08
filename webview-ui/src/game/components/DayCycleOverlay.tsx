/**
 * DayCycleOverlay.tsx
 * Day start and day transition confirmation overlay.
 */

import { DAY_CYCLE } from '../gameData.js';
import type { GameMetrics } from '../useGameState.js';

interface DayCycleOverlayProps {
  phase: 'day_start' | 'day_end';
  currentDay: number;
  metrics: GameMetrics;
  completedTodayCount: number;
  totalTodayCount: number;
  missedTodayCount: number;
  missedSatisfactionPenalty: number;
  onDismiss: () => void;
}

export function DayCycleOverlay({
  phase,
  currentDay,
  metrics,
  completedTodayCount,
  totalTodayCount,
  missedTodayCount,
  missedSatisfactionPenalty,
  onDismiss,
}: DayCycleOverlayProps) {
  const isStart = phase === 'day_start';
  const hasMissedTasks = missedTodayCount > 0;

  return (
    <div className="day-overlay-backdrop">
      <div className={`day-overlay-card ${isStart ? 'day-overlay-start' : 'day-overlay-end'}`}>
        {isStart ? (
          <>
            <div className="day-overlay-icon">🌅</div>
            <h2 className="day-overlay-title">Day {currentDay} Begins</h2>
            <p className="day-overlay-message">{DAY_CYCLE.day_start}</p>
            <div className="day-overlay-metrics-row">
              <MetricChip icon="⭐" label="Score" value={String(metrics.score)} />
              <MetricChip icon="😊" label="Customer" value={`${metrics.customerSatisfaction}%`} />
            </div>
            <button className="day-overlay-btn" onClick={onDismiss}>
              Let's Start! →
            </button>
          </>
        ) : (
          <>
            <div className="day-overlay-icon">{hasMissedTasks ? '⚠️' : '🌙'}</div>
            <h2 className="day-overlay-title">
              {hasMissedTasks ? 'You Are Ending the Day Early' : `Day ${currentDay} Complete`}
            </h2>
            <p className="day-overlay-message">
              {hasMissedTasks
                ? `${completedTodayCount}/${totalTodayCount} tasks completed. ${missedTodayCount} missed task${missedTodayCount === 1 ? '' : 's'} will lower customer satisfaction by -${missedSatisfactionPenalty}%.`
                : `All ${completedTodayCount} tasks for today are complete. You are ready to move to the next day.`}
            </p>

            <div className="day-end-metrics">
              <h3 className="day-end-metrics-title">Day Summary</h3>
              <div className="day-end-metrics-list">
                <DayMetricRow
                  icon="⏱"
                  label="Time"
                  delta={DAY_CYCLE.day_end.metrics_update.time}
                  unit="d"
                  negate
                />
                <DayMetricRow
                  icon="😊"
                  label="Customer Satisfaction"
                  delta={hasMissedTasks ? -missedSatisfactionPenalty : DAY_CYCLE.day_end.metrics_update.customer_satisfaction}
                  unit="%"
                />
              </div>
            </div>

            <button className="day-overlay-btn" onClick={onDismiss}>
              {hasMissedTasks ? 'Accept Penalty and Continue →' : 'Move to Next Day →'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function MetricChip({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="metric-chip">
      <span>{icon}</span>
      <span className="metric-chip-label">{label}</span>
      <span className="metric-chip-value">{value}</span>
    </div>
  );
}

function DayMetricRow({
  icon,
  label,
  delta,
  unit,
  negate,
}: {
  icon: string;
  label: string;
  delta: number;
  unit: string;
  negate?: boolean;
}) {
  const isGood = negate ? delta < 0 : delta > 0;
  const isBad = negate ? delta > 0 : delta < 0;
  const sign = delta > 0 ? '+' : '';
  return (
    <div className="day-metric-row">
      <span className="day-metric-icon">{icon}</span>
      <span className="day-metric-label">{label}</span>
      <span
        className={`day-metric-delta ${isGood ? 'delta-good' : isBad ? 'delta-bad' : 'delta-neutral'}`}
      >
        {sign}
        {delta}
        {unit}
      </span>
    </div>
  );
}
