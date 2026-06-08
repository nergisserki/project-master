/**
 * TooltipPanel.tsx
 * Learning notification shown after a task is completed.
 * It closes automatically after 6 seconds and can also be dismissed manually.
 */

import type { ActiveToast } from '../useGameState.js';

interface TooltipPanelProps {
  toast: ActiveToast;
  onDismiss: () => void;
}

export function TooltipPanel({ toast, onDismiss }: TooltipPanelProps) {
  return (
    <div className="toast-panel">
      <div className="toast-header">
        <span className="toast-icon">💡</span>
        <span className="toast-title">Learning Note</span>
        <button className="toast-close" onClick={onDismiss}>
          ×
        </button>
      </div>
      <p className="toast-message">{toast.message}</p>
      <div className="toast-progress">
        <div className="toast-progress-bar" />
      </div>
    </div>
  );
}
