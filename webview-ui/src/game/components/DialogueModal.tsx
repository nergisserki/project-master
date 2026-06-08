/**
 * DialogueModal.tsx
 * NPC dialogue modal. Opens when an NPC is selected.
 * Choosing a dialogue option advances the related task.
 */

import { getActiveDialogueForNpc, NPC_EMOJIS, NPC_LABELS, type NpcId } from '../gameData.js';

interface DialogueModalProps {
  npcId: NpcId;
  activeTalkTasks: { taskId: string, dialogueId: string }[];
  onAdvanceTask: (taskId: string) => void;
  onClose: () => void;
}

export function DialogueModal({
  npcId,
  activeTalkTasks,
  onAdvanceTask,
  onClose,
}: DialogueModalProps) {
  const dialogue = getActiveDialogueForNpc(npcId, activeTalkTasks);

  return (
    <div className="dialogue-backdrop" onClick={onClose}>
      <div className="dialogue-modal" onClick={(e) => e.stopPropagation()}>
        {/* NPC header */}
        <div className="dialogue-header">
          <div className="dialogue-npc-avatar">{NPC_EMOJIS[npcId]}</div>
          <div>
            <p className="dialogue-npc-name">{NPC_LABELS[npcId]}</p>
            <p className="dialogue-npc-role">NPC</p>
          </div>
          <button className="dialogue-close" onClick={onClose}>
            ×
          </button>
        </div>

        {/* Dialogue content */}
        <div className="dialogue-body">
          {dialogue ? (
            <>
              <div className="dialogue-bubble">
                <p className="dialogue-text">"{dialogue.text}"</p>
              </div>

              <div className="dialogue-options">
                {dialogue.options
                  .map((option, i) => (
                    <button
                      key={i}
                      className="dialogue-option-btn"
                      onClick={() => {
                        onAdvanceTask(dialogue.taskId);
                        onClose();
                      }}
                    >
                      <span className="dialogue-option-arrow">▶</span>
                      {option.text}
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <div className="dialogue-empty">
              <p className="dialogue-text">
                "That is all I have for now. Good luck!"
              </p>
              <div className="dialogue-options">
                <button className="dialogue-option-btn" onClick={onClose}>
                  <span className="dialogue-option-arrow">▶</span>
                  Got it, see you.
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
