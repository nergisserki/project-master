/**
 * TaskPanel.tsx
 * Task list drawer panel.
 */

import type { TaskEntry } from '../useGameState.js';

interface TaskPanelProps {
  taskEntries: TaskEntry[];
  onClose: () => void;
}

const STATUS_ICONS: Record<string, string> = {
  locked: '🔒',
  available: '🔵',
  active: '⚡',
  completed: '✅',
};

export function TaskPanel({ taskEntries, onClose }: TaskPanelProps) {
  const totalScore = taskEntries
    .filter((e) => e.status === 'completed')
    .reduce((s, e) => s + e.task.outcome.score, 0);
  const completedCount = taskEntries.filter((e) => e.status === 'completed').length;

  return (
    <div className="task-panel-backdrop" onClick={onClose}>
      <div className="task-panel" onClick={(e) => e.stopPropagation()}>
        <div className="task-panel-header">
          <div>
            <h2 className="task-panel-title">📋 Project Tasks</h2>
            <p className="task-panel-sub">
              {completedCount}/{taskEntries.length} completed · {totalScore} points
            </p>
          </div>
          <button className="task-panel-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="task-list">
          {taskEntries.map(({ task, status, currentStepIndex }) => (
            <div key={task.id} className={`task-item task-item-${status}`}>
              <div className="task-item-header">
                <span className="task-status-icon">{STATUS_ICONS[status]}</span>
                <div className="task-item-info">
                  <span className="task-item-title">{task.title}</span>
                  <span className="task-item-meta">{task.duration_days} day{task.duration_days === 1 ? '' : 's'}</span>
                </div>
                <span className="task-item-score">+{task.outcome.score}p</span>
              </div>

              {status !== 'locked' && (
                <div className="task-item-body">
                  <p className="task-item-desc">{task.description}</p>
                  <div className="task-item-learning">
                    💡 <em>{task.learning}</em>
                  </div>
                  <div className="task-item-outcomes">
                    <span className="outcome-badge outcome-time">⏱ +{task.outcome.time}d</span>
                    <span className="outcome-badge outcome-score">⭐ +{task.outcome.score}</span>
                  </div>

                  <div className="task-item-actions">
                    {status === 'active' && (
                      <span className="task-completed-badge task-step-badge">
                        Step: {currentStepIndex} / {task.steps.length}
                      </span>
                    )}
                    {status === 'completed' && (
                      <span className="task-completed-badge">Completed ✅</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
