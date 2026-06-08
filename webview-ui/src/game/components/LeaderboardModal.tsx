/**
 * LeaderboardModal.tsx
 * Ranked leaderboard loaded from localStorage.
 */

import type { LeaderboardEntry } from '../useGameState.js';

interface LeaderboardModalProps {
  leaderboard: LeaderboardEntry[];
  currentPlayerName: string;
  currentScore: number;
  onClose: () => void;
}

const MEDAL: Record<number, string> = {
  0: '🥇',
  1: '🥈',
  2: '🥉',
};

export function LeaderboardModal({
  leaderboard,
  currentPlayerName,
  currentScore,
  onClose,
}: LeaderboardModalProps) {
  const sorted = [...leaderboard].sort((a, b) => b.score - a.score);

  return (
    <div className="lb-backdrop" onClick={onClose}>
      <div className="lb-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="lb-header">
          <div className="lb-title-row">
            <span className="lb-trophy">🏆</span>
            <h2 className="lb-title">Leaderboard</h2>
          </div>
          <button className="lb-close" onClick={onClose}>×</button>
        </div>

        {/* Current player score */}
        {currentPlayerName && (
          <div className="lb-current-player">
            <span className="lb-current-label">Your Score</span>
            <div className="lb-current-info">
              <span className="lb-current-name">👤 {currentPlayerName}</span>
              <span className="lb-current-score">⭐ {currentScore}</span>
            </div>
          </div>
        )}

        {/* List */}
        <div className="lb-list">
          {sorted.length === 0 ? (
            <div className="lb-empty">
              <p>No saved scores yet.</p>
              <p className="lb-empty-hint">Complete tasks or end the day and your score will be saved here.</p>
            </div>
          ) : (
            sorted.map((entry, i) => {
              const isCurrentPlayer = entry.name === currentPlayerName;
              return (
                <div
                  key={`${entry.name}-${i}`}
                  className={`lb-row ${i < 3 ? `lb-row-top lb-row-rank-${i}` : ''} ${isCurrentPlayer ? 'lb-row-me' : ''}`}
                >
                  <span className="lb-rank">
                    {MEDAL[i] ?? `#${i + 1}`}
                  </span>
                  <div className="lb-row-info">
                    <span className="lb-row-name">
                      {entry.name}
                      {isCurrentPlayer && <span className="lb-you-badge"> (You)</span>}
                    </span>
                    <span className="lb-row-meta">
                      ✅ {entry.completedTasks} tasks · {entry.date}
                    </span>
                  </div>
                  <span className="lb-row-score">⭐ {entry.score}</span>
                </div>
              );
            })
          )}
        </div>

        <button className="lb-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
