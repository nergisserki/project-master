/**
 * NpcOverlay.tsx
 * Shows NPC labels and dialogue indicators.
 */

import { useEffect, useState } from 'react';

import { CHARACTER_SITTING_OFFSET_PX, TOOL_OVERLAY_VERTICAL_OFFSET } from '../../constants.js';
import type { OfficeState } from '../../office/engine/officeState.js';
import { CharacterState, TILE_SIZE } from '../../office/types.js';
import { getActiveDialogueForNpc, NPC_EMOJIS, NPC_IDS, NPC_LABELS, type NpcId } from '../gameData.js';

interface NpcOverlayProps {
  officeState: OfficeState;
  containerRef: React.RefObject<HTMLDivElement | null>;
  zoom: number;
  panRef: React.RefObject<{ x: number; y: number }>;
  activeTalkTasks: { taskId: string, dialogueId: string }[];
  onNpcClick: (npcId: NpcId) => void;
}

export function NpcOverlay({
  officeState,
  containerRef,
  zoom,
  panRef,
  activeTalkTasks,
  onNpcClick,
}: NpcOverlayProps) {
  const [, setTick] = useState(0);
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      setTick((n) => n + 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const el = containerRef.current;
  if (!el) return null;

  const rect = el.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const canvasW = Math.round(rect.width * dpr);
  const canvasH = Math.round(rect.height * dpr);
  const layout = officeState.getLayout();
  const mapW = layout.cols * TILE_SIZE * zoom;
  const mapH = layout.rows * TILE_SIZE * zoom;
  const deviceOffsetX = Math.floor((canvasW - mapW) / 2) + Math.round(panRef.current.x);
  const deviceOffsetY = Math.floor((canvasH - mapH) / 2) + Math.round(panRef.current.y);

  const npcEntries = Object.entries(NPC_IDS) as [NpcId, number][];

  // Determine which single NPC should show the dialogue icon.
  // We iterate activeTalkTasks in order and pick the first NPC that owns one of them.
  // This ensures only ONE NPC shows the icon at a time, even when multiple tasks
  // are simultaneously waiting on "talk" steps for different NPCs.
  let activeIconNpcId: NpcId | null = null;
  for (const activeTask of activeTalkTasks) {
    for (const [npcId] of npcEntries) {
      const dialogue = getActiveDialogueForNpc(npcId, [activeTask]);
      if (dialogue) {
        activeIconNpcId = npcId;
        break;
      }
    }
    if (activeIconNpcId) break;
  }

  return (
    <>
      {npcEntries.map(([npcId, charId]) => {
        const ch = officeState.characters.get(charId);
        if (!ch) return null;

        // NPC screen position.
        const sittingOffset = ch.state === CharacterState.TYPE ? CHARACTER_SITTING_OFFSET_PX : 0;
        const screenX = (deviceOffsetX + ch.x * zoom) / dpr;
        const screenY =
          (deviceOffsetY + (ch.y + sittingOffset - TOOL_OVERLAY_VERTICAL_OFFSET - 8) * zoom) / dpr;

        // Only show the dialogue icon on the single active NPC
        const hasDialogue = npcId === activeIconNpcId;

        return (
          <div
            key={npcId}
            className="npc-overlay"
            style={{ left: screenX, top: screenY - 30 }}
            onClick={() => onNpcClick(npcId)}
            title={`Talk to ${NPC_LABELS[npcId]}`}
          >
            {/* NPC label */}
            <div className="npc-label-badge">
              <span>{NPC_EMOJIS[npcId]}</span>
              <span className="npc-label-text">{NPC_LABELS[npcId]}</span>
            </div>
            {/* Dialogue indicator — only shown on the currently relevant NPC */}
            {hasDialogue && (
              <div className="npc-dialogue-indicator pixel-pulse">!</div>
            )}
          </div>
        );
      })}
    </>
  );
}
