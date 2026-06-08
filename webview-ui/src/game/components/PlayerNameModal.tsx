/**
 * PlayerNameModal.tsx
 * Opens at game start. The player can choose a name and character.
 */

import { useState } from 'react';

export type PlayerCharacterChoice = 'female' | 'male';

interface PlayerNameModalProps {
  onSubmit: (name: string, character: PlayerCharacterChoice) => void;
  onOpenLeaderboard: () => void;
}

export function PlayerNameModal({ onSubmit, onOpenLeaderboard }: PlayerNameModalProps) {
  const [name, setName] = useState('');
  const [character, setCharacter] = useState<PlayerCharacterChoice>('female');

  const handleSubmit = () => {
    const trimmed = name.trim();
    onSubmit(trimmed || 'Anonymous', character);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className="name-modal-backdrop">
      <div className="name-modal">
        <div className="name-modal-header">
          <div className="name-modal-logo">🎓</div>
          <h1 className="name-modal-title">System Analysis Training Game</h1>
          <p className="name-modal-subtitle">
            Learn by playing. Complete tasks, earn points, and climb the leaderboard.
          </p>
        </div>

        <div className="name-modal-features">
          <div className="name-feature">
            <span className="name-feature-icon">💬</span>
            <span>Talk to NPCs and learn</span>
          </div>
          <div className="name-feature">
            <span className="name-feature-icon">🧩</span>
            <span>Scenario, ordering, and matching tasks</span>
          </div>
          <div className="name-feature">
            <span className="name-feature-icon">🏆</span>
            <span>Compete on the leaderboard</span>
          </div>
        </div>

        <div className="character-select-group">
          <p className="name-input-label">Choose your character</p>
          <div className="character-option-grid" role="radiogroup" aria-label="Character selection">
            <button
              type="button"
              className={`character-option ${character === 'female' ? 'character-option-active' : ''}`}
              onClick={() => setCharacter('female')}
              role="radio"
              aria-checked={character === 'female'}
            >
              <span className="character-option-avatar character-option-avatar-female" />
              <span className="character-option-name">Female</span>
              <span className="character-option-note">Current character</span>
            </button>
            <button
              type="button"
              className={`character-option ${character === 'male' ? 'character-option-active' : ''}`}
              onClick={() => setCharacter('male')}
              role="radio"
              aria-checked={character === 'male'}
            >
              <span className="character-option-avatar character-option-avatar-male" />
              <span className="character-option-name">Male</span>
              <span className="character-option-note">Alternate character</span>
            </button>
          </div>
        </div>

        <div className="name-input-group">
          <label className="name-input-label" htmlFor="player-name-input">
            What is your name? (Shown on the leaderboard)
          </label>
          <input
            id="player-name-input"
            type="text"
            className="name-input"
            placeholder="Enter your name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={30}
            autoFocus
          />
        </div>

        <div className="name-modal-actions">
          <button className="name-start-btn" onClick={handleSubmit}>
            🚀 Start Game
          </button>
          <button className="name-lb-btn" onClick={onOpenLeaderboard}>
            🏆 View Leaderboard
          </button>
        </div>

        <p className="name-modal-hint">
          A name is optional. If you leave it blank, you will be saved as "Anonymous".
        </p>
      </div>
    </div>
  );
}
