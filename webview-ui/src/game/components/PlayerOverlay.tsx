/**
 * PlayerOverlay.tsx
 * Shows the "YOU" label and PC interaction hint.
 */

import { useEffect, useState } from 'react';

import { CHARACTER_SITTING_OFFSET_PX, TOOL_OVERLAY_VERTICAL_OFFSET } from '../../constants.js';
import type { OfficeState } from '../../office/engine/officeState.js';
import { CharacterState, TILE_SIZE } from '../../office/types.js';
import { PLAYER_ID } from '../gameData.js';

interface PlayerOverlayProps {
  officeState: OfficeState;
  containerRef: React.RefObject<HTMLDivElement | null>;
  zoom: number;
  panRef: React.RefObject<{ x: number; y: number }>;
  /** Interaction hint to show. Hidden when null. */
  interactionHint: string | null;
}

export function PlayerOverlay({
  officeState,
  containerRef,
  zoom,
  panRef,
  interactionHint,
}: PlayerOverlayProps) {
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

  const ch = officeState.characters.get(PLAYER_ID);
  if (!ch) return null;

  const rect = el.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const canvasW = Math.round(rect.width * dpr);
  const canvasH = Math.round(rect.height * dpr);
  const layout = officeState.getLayout();
  const mapW = layout.cols * TILE_SIZE * zoom;
  const mapH = layout.rows * TILE_SIZE * zoom;
  const deviceOffsetX = Math.floor((canvasW - mapW) / 2) + Math.round(panRef.current.x);
  const deviceOffsetY = Math.floor((canvasH - mapH) / 2) + Math.round(panRef.current.y);

  const sittingOffset = ch.state === CharacterState.TYPE ? CHARACTER_SITTING_OFFSET_PX : 0;
  const screenX = (deviceOffsetX + ch.x * zoom) / dpr;
  const screenY =
    (deviceOffsetY + (ch.y + sittingOffset - TOOL_OVERLAY_VERTICAL_OFFSET) * zoom) / dpr;

  return (
    <>
      {/* Player label */}
      <div
        className="player-label"
        style={{ left: screenX, top: screenY - 28 }}
      >
        <span className="player-label-arrow">▼</span>
        <span className="player-label-text">YOU</span>
      </div>

      {/* Interaction hint */}
      {interactionHint && (
        <div
          className="player-interact-hint pixel-pulse"
          style={{ left: screenX, top: screenY - 52 }}
        >
          {interactionHint}
        </div>
      )}
    </>
  );
}
