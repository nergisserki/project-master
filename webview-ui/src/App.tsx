import { useCallback, useEffect, useRef, useState } from 'react';

import { toMajorMinor } from './changelogData.js';
import { BottomToolbar } from './components/BottomToolbar.js';
import { ChangelogModal } from './components/ChangelogModal.js';
import { DebugView } from './components/DebugView.js';
import { EditActionBar } from './components/EditActionBar.js';
import { MigrationNotice } from './components/MigrationNotice.js';
import { SettingsModal } from './components/SettingsModal.js';
import { Tooltip } from './components/Tooltip.js';
import { Modal } from './components/ui/Modal.js';
import { VersionIndicator } from './components/VersionIndicator.js';
import { ZoomControls } from './components/ZoomControls.js';
import { DayCycleOverlay } from './game/components/DayCycleOverlay.js';
import { DialogueModal } from './game/components/DialogueModal.js';
import { GameHUD } from './game/components/GameHUD.js';
import { LeaderboardModal } from './game/components/LeaderboardModal.js';
import { NpcOverlay } from './game/components/NpcOverlay.js';
import { PcTaskModal } from './game/components/PcTaskModal.js';
import { PlayerNameModal, type PlayerCharacterChoice } from './game/components/PlayerNameModal.js';
import { PlayerOverlay } from './game/components/PlayerOverlay.js';
import { TaskPanel } from './game/components/TaskPanel.js';
import { TooltipPanel } from './game/components/TooltipPanel.js';
import { NPC_IDS } from './game/gameData.js';
import { DAY_TASKS, useGameState } from './game/useGameState.js';
import { useEditorActions } from './hooks/useEditorActions.js';
import { useEditorKeyboard } from './hooks/useEditorKeyboard.js';
import { useExtensionMessages } from './hooks/useExtensionMessages.js';
import { OfficeCanvas } from './office/components/OfficeCanvas.js';
import { ToolOverlay } from './office/components/ToolOverlay.js';
import { EditorState } from './office/editor/editorState.js';
import { EditorToolbar } from './office/editor/EditorToolbar.js';
import { OfficeState } from './office/engine/officeState.js';
import { isRotatable } from './office/layout/furnitureCatalog.js';
import { EditTool } from './office/types.js';
import { isBrowserRuntime } from './runtime.js';
import { vscode } from './vscodeApi.js';

// Game state lives outside React — updated imperatively by message handlers
const officeStateRef = { current: null as OfficeState | null };
const editorState = new EditorState();
const PLAYER_CHARACTER_APPEARANCE: Record<PlayerCharacterChoice, { palette: number; hueShift: number }> = {
  female: { palette: 1, hueShift: 200 },
  male: { palette: 0, hueShift: 0 },
};

function getOfficeState(): OfficeState {
  if (!officeStateRef.current) {
    officeStateRef.current = new OfficeState();
  }
  return officeStateRef.current;
}

function App() {
  // Browser runtime (dev or static dist): dispatch mock messages after the
  // useExtensionMessages listener has been registered.
  useEffect(() => {
    if (isBrowserRuntime) {
      void import('./browserMock.js').then(({ dispatchMockMessages }) => dispatchMockMessages());
    }
  }, []);

  const editor = useEditorActions(getOfficeState, editorState);

  const isEditDirty = useCallback(
    () => editor.isEditMode && editor.isDirty,
    [editor.isEditMode, editor.isDirty],
  );

  // ── Game state ───────────────────────────────────────────────────────────
  const game = useGameState();

  const {
    agents,
    selectedAgent,
    agentTools,
    agentStatuses,
    subagentTools,
    subagentCharacters,
    layoutReady,
    layoutWasReset,
    loadedAssets,
    workspaceFolders,
    externalAssetDirectories,
    lastSeenVersion,
    extensionVersion,
    watchAllSessions,
    setWatchAllSessions,
    alwaysShowLabels,
    hooksEnabled,
    setHooksEnabled,
    hooksInfoShown,
  } = useExtensionMessages(getOfficeState, editor.setLastSavedLayout, isEditDirty, game.loadExternalLeaderboard);

  // NPC'leri ve oyuncuyu layout hazır olunca spawn et (bir kez)
  const npcSpawnedRef = useRef(false);
  useEffect(() => {
    if (layoutReady && !npcSpawnedRef.current) {
      npcSpawnedRef.current = true;
      const os = getOfficeState();
      os.spawnNpcs(NPC_IDS as unknown as Record<string, number>);
      os.spawnPlayer(); // oyuncu karakteri oluştur
    }
  }, [layoutReady]);

  // Pc'den otomatik kalkma durumunu engine'e senkronize et
  useEffect(() => {
    if (layoutReady && !game.isAtPc) {
      getOfficeState().playerLeavePC();
    }
  }, [layoutReady, game.isAtPc]);

  // Etkileşim yakınlıklarını her frame'de kontrol et
  const [playerNearPc, setPlayerNearPc] = useState(false);
  const [playerNearNpc, setPlayerNearNpc] = useState<number | null>(null);
  useEffect(() => {
    let rafId = 0;
    const check = () => {
      const os = getOfficeState();
      setPlayerNearPc(os.isPlayerAdjacentToPc());
      setPlayerNearNpc(os.getAdjacentNpc());
      rafId = requestAnimationFrame(check);
    };
    rafId = requestAnimationFrame(check);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Ok tuşları + E/ESC klavye kontrolü
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Input/textarea odaklıyken veya edit modunda yoksay
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        editor.isEditMode
      ) return;

      const os = getOfficeState();

      // PC'den kalkma
      if (e.key === 'Escape' && game.isAtPc) {
        os.playerLeavePC();
        game.closePcTasks();
        return;
      }

      // Diyalog/panel kapatma
      if (e.key === 'Escape') {
        if (game.activeDialogueNpc) { game.closeDialogue(); return; }
        if (game.isTaskPanelOpen) { game.toggleTaskPanel(); return; }
      }

      // PC'deyken hareket yok
      if (game.isAtPc) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          os.movePlayerDir('up');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          os.movePlayerDir('down');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          os.movePlayerDir('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          os.movePlayerDir('right');
          break;
        case 'e':
        case 'E':
          if (os.isPlayerAdjacentToPc()) {
            os.sitPlayerAtPc();
            game.openPcTasks();
          }
          break;
        case 'f':
        case 'F':
          {
            const npcCharId = os.getAdjacentNpc();
            if (npcCharId !== null) {
              const npcId = (Object.keys(game.npcCharacterIds) as Array<keyof typeof game.npcCharacterIds>)
                .find(k => game.npcCharacterIds[k] === npcCharId);
              if (npcId) {
                game.openDialogue(npcId);
              }
            }
          }
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        editor.isEditMode
      ) return;

      if (['ArrowUp', 'w', 'W', 'ArrowDown', 's', 'S', 'ArrowLeft', 'a', 'A', 'ArrowRight', 'd', 'D'].includes(e.key)) {
        getOfficeState().stopPlayer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [editor.isEditMode, game]);

  // Show migration notice once layout reset is detected
  const [migrationNoticeDismissed, setMigrationNoticeDismissed] = useState(false);
  const showMigrationNotice = layoutWasReset && !migrationNoticeDismissed;

  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHooksInfoOpen, setIsHooksInfoOpen] = useState(false);
  const [hooksTooltipDismissed, setHooksTooltipDismissed] = useState(false);
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [alwaysShowOverlay, setAlwaysShowOverlay] = useState(false);

  const currentMajorMinor = toMajorMinor(extensionVersion);

  const handleWhatsNewDismiss = useCallback(() => {
    vscode.postMessage({ type: 'setLastSeenVersion', version: currentMajorMinor });
  }, [currentMajorMinor]);

  const handleOpenChangelog = useCallback(() => {
    setIsChangelogOpen(true);
    vscode.postMessage({ type: 'setLastSeenVersion', version: currentMajorMinor });
  }, [currentMajorMinor]);

  // Sync alwaysShowOverlay from persisted settings
  useEffect(() => {
    setAlwaysShowOverlay(alwaysShowLabels);
  }, [alwaysShowLabels]);

  const handleToggleDebugMode = useCallback(() => setIsDebugMode((prev) => !prev), []);
  const handleToggleAlwaysShowOverlay = useCallback(() => {
    setAlwaysShowOverlay((prev) => {
      const newVal = !prev;
      vscode.postMessage({ type: 'setAlwaysShowLabels', enabled: newVal });
      return newVal;
    });
  }, []);

  const handleSelectAgent = useCallback((id: number) => {
    vscode.postMessage({ type: 'focusAgent', id });
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);

  const [editorTickForKeyboard, setEditorTickForKeyboard] = useState(0);
  useEditorKeyboard(
    editor.isEditMode,
    editorState,
    editor.handleDeleteSelected,
    editor.handleRotateSelected,
    editor.handleToggleState,
    editor.handleUndo,
    editor.handleRedo,
    useCallback(() => setEditorTickForKeyboard((n) => n + 1), []),
    editor.handleToggleEditMode,
  );

  const handleCloseAgent = useCallback((id: number) => {
    vscode.postMessage({ type: 'closeAgent', id });
  }, []);

  const handleClick = useCallback((agentId: number) => {
    // If clicked agent is a sub-agent, focus the parent's terminal instead
    const os = getOfficeState();
    const meta = os.subagentMeta.get(agentId);
    const focusId = meta ? meta.parentAgentId : agentId;
    vscode.postMessage({ type: 'focusAgent', id: focusId });
  }, []);

  const officeState = getOfficeState();

  // Force dependency on editorTickForKeyboard to propagate keyboard-triggered re-renders
  void editorTickForKeyboard;

  // Show "Press R to rotate" hint when a rotatable item is selected or being placed
  const showRotateHint =
    editor.isEditMode &&
    (() => {
      if (editorState.selectedFurnitureUid) {
        const item = officeState
          .getLayout()
          .furniture.find((f) => f.uid === editorState.selectedFurnitureUid);
        if (item && isRotatable(item.type)) return true;
      }
      if (
        editorState.activeTool === EditTool.FURNITURE_PLACE &&
        isRotatable(editorState.selectedFurnitureType)
      ) {
        return true;
      }
      return false;
    })();

  if (!layoutReady) {
    return <div className="w-full h-full flex items-center justify-center ">Loading...</div>;
  }

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden">
      <OfficeCanvas
        officeState={officeState}
        onClick={handleClick}
        isEditMode={editor.isEditMode}
        editorState={editorState}
        onEditorTileAction={editor.handleEditorTileAction}
        onEditorEraseAction={editor.handleEditorEraseAction}
        onEditorSelectionChange={editor.handleEditorSelectionChange}
        onDeleteSelected={editor.handleDeleteSelected}
        onRotateSelected={editor.handleRotateSelected}
        onDragMove={editor.handleDragMove}
        editorTick={editor.editorTick}
        zoom={editor.zoom}
        onZoomChange={editor.handleZoomChange}
        panRef={editor.panRef}
      />

      {!isDebugMode ? (
        <>
          <ZoomControls zoom={editor.zoom} onZoomChange={editor.handleZoomChange} />

          {/* Vignette overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'var(--vignette)' }}
          />

          {editor.isEditMode && editor.isDirty && (
            <EditActionBar editor={editor} editorState={editorState} />
          )}

          {showRotateHint && (
            <div
              className="absolute left-1/2 -translate-x-1/2 z-11 bg-accent-bright text-white text-sm py-3 px-8 rounded-none border-2 border-accent shadow-pixel pointer-events-none whitespace-nowrap"
              style={{ top: editor.isDirty ? 64 : 8 }}
            >
              Rotate (R)
            </div>
          )}

          {editor.isEditMode &&
            (() => {
              const selUid = editorState.selectedFurnitureUid;
              const selColor = selUid
                ? (officeState.getLayout().furniture.find((f) => f.uid === selUid)?.color ?? null)
                : null;
              return (
                <EditorToolbar
                  activeTool={editorState.activeTool}
                  selectedTileType={editorState.selectedTileType}
                  selectedFurnitureType={editorState.selectedFurnitureType}
                  selectedFurnitureUid={selUid}
                  selectedFurnitureColor={selColor}
                  floorColor={editorState.floorColor}
                  wallColor={editorState.wallColor}
                  selectedWallSet={editorState.selectedWallSet}
                  onToolChange={editor.handleToolChange}
                  onTileTypeChange={editor.handleTileTypeChange}
                  onFloorColorChange={editor.handleFloorColorChange}
                  onWallColorChange={editor.handleWallColorChange}
                  onWallSetChange={editor.handleWallSetChange}
                  onSelectedFurnitureColorChange={editor.handleSelectedFurnitureColorChange}
                  onFurnitureTypeChange={editor.handleFurnitureTypeChange}
                  loadedAssets={loadedAssets}
                />
              );
            })()}

          <ToolOverlay
            officeState={officeState}
            agents={agents}
            agentTools={agentTools}
            subagentCharacters={subagentCharacters}
            containerRef={containerRef}
            zoom={editor.zoom}
            panRef={editor.panRef}
            onCloseAgent={handleCloseAgent}
            alwaysShowOverlay={alwaysShowOverlay}
          />

          {/* ── Game Layer ────────────────────────────── */}
          {!editor.isEditMode && (
            <>
              {/* NPC tıklanabilir overlay'leri */}
              <NpcOverlay
                officeState={officeState}
                containerRef={containerRef}
                zoom={editor.zoom}
                panRef={editor.panRef}
                activeTalkTasks={game.getActiveTalkTasks()}
                onNpcClick={game.openDialogue}
              />

              {/* Oyuncu etiketi + E/F tuşu ipucu */}
              <PlayerOverlay
                officeState={officeState}
                containerRef={containerRef}
                zoom={editor.zoom}
                panRef={editor.panRef}
                interactionHint={
                  playerNearPc && !game.isAtPc ? '[ E ] Sit at Computer' :
                  playerNearNpc && !game.activeDialogueNpc ? '[ F ] Talk' : null
                }
              />

              {/* HUD — sağ üst köşe */}
              <GameHUD
                metrics={game.metrics}
                currentDay={game.currentDay}
                playerName={game.playerName}
                onEndDay={game.openDayEnd}
                onToggleTaskPanel={game.toggleTaskPanel}
                onOpenLeaderboard={game.openLeaderboard}
                onReturnToMainMenu={game.returnToMainMenu}
                isTaskPanelOpen={game.isTaskPanelOpen}
                currentDayCompletedCount={game.currentDayCompletedCount}
                currentDayTaskCount={game.currentDayTaskCount}
                isCurrentDayComplete={game.isCurrentDayComplete}
              />

              {/* Görev paneli */}
              {game.isTaskPanelOpen && (
                <TaskPanel
                  taskEntries={game.taskEntries.filter((e) => {
                    const todayTasks = DAY_TASKS[game.currentDay] ?? [];
                    return todayTasks.includes(e.task.id);
                  })}
                  onClose={game.toggleTaskPanel}
                />
              )}

              {/* NPC Diyalog modalı */}
              {game.activeDialogueNpc && (
                <DialogueModal
                  npcId={game.activeDialogueNpc}
                  activeTalkTasks={game.getActiveTalkTasks()}
                  onAdvanceTask={game.advanceTaskStep}
                  onClose={game.closeDialogue}
                />
              )}

              {/* Gün döngüsü overlay */}
              {game.dayCyclePhase !== 'idle' && (
                <DayCycleOverlay
                  phase={game.dayCyclePhase}
                  currentDay={game.currentDay}
                  metrics={game.metrics}
                  completedTodayCount={game.currentDayCompletedCount}
                  totalTodayCount={game.currentDayTaskCount}
                  missedTodayCount={game.currentDayIncompleteCount}
                  missedSatisfactionPenalty={game.missedTaskSatisfactionPenalty}
                  onDismiss={
                    game.dayCyclePhase === 'day_start' ? game.dismissDayStart : game.advanceDay
                  }
                />
              )}

              {/* Öğrenme tooltip bildirimi */}
              {game.activeToast && (
                <TooltipPanel
                  toast={game.activeToast}
                  onDismiss={game.dismissToast}
                />
              )}

              {/* PC Görev Ekranı */}
              {game.isAtPc && (
                <PcTaskModal
                  activePcTasks={game.getActivePcTasks()}
                  onAdvanceTask={game.advanceTaskStep}
                  onLeave={() => {
                    getOfficeState().playerLeavePC();
                    game.closePcTasks();
                  }}
                  onSkipTask={game.skipTask}
                  onChangeSatisfaction={game.changeSatisfaction}
                />
              )}

              {/* Leaderboard Modalı */}
              {game.isLeaderboardOpen && (
                <LeaderboardModal
                  leaderboard={game.leaderboard}
                  currentPlayerName={game.playerName}
                  currentScore={game.metrics.score}
                  onClose={game.closeLeaderboard}
                />
              )}

              {/* Dinamik Gün Geçiş Modalı */}
              {game.gameOverReason && (
                <div className="game-over-backdrop">
                  <div className="game-over-modal">
                    <div className="game-over-icon">💔</div>
                    <h2 className="game-over-title">Game Over</h2>
                    <p className="game-over-text">{game.gameOverReason}</p>
                    <p className="game-over-subtext">
                      The project was lost because customer satisfaction reached zero.
                    </p>
                    <button
                      className="game-over-btn"
                      onClick={() => window.location.reload()}
                    >
                      Restart
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <DebugView
          agents={agents}
          selectedAgent={selectedAgent}
          agentTools={agentTools}
          agentStatuses={agentStatuses}
          subagentTools={subagentTools}
          onSelectAgent={handleSelectAgent}
        />
      )}

      {/* Oyuncu İsim Modalı — oyun başında açılır, debug modundan bağımsız */}
      {game.isNameModalOpen && (
        <PlayerNameModal
          onSubmit={(name, character) => {
            game.submitPlayerName(name);
            const appearance = PLAYER_CHARACTER_APPEARANCE[character];
            getOfficeState().setPlayerAppearance(appearance.palette, appearance.hueShift);
          }}
          onOpenLeaderboard={game.openLeaderboard}
        />
      )}

      {/* Hooks first-run tooltip */}
      {!hooksInfoShown && !hooksTooltipDismissed && (
        <Tooltip
          title="Instant Detection Active"
          position="top-right"
          onDismiss={() => {
            setHooksTooltipDismissed(true);
            vscode.postMessage({ type: 'setHooksInfoShown' });
          }}
        >
          <span className="text-sm text-text leading-none">
            Your agents now respond in real-time.{' '}
            <span
              className="text-accent cursor-pointer underline"
              onClick={() => {
                setIsHooksInfoOpen(true);
                setHooksTooltipDismissed(true);
                vscode.postMessage({ type: 'setHooksInfoShown' });
              }}
            >
              View more
            </span>
          </span>
        </Tooltip>
      )}

      {/* Hooks info modal */}
      <Modal
        isOpen={isHooksInfoOpen}
        onClose={() => setIsHooksInfoOpen(false)}
        title="Instant Detection is ON"
        zIndex={52}
      >
        <div className="text-base text-text px-10" style={{ lineHeight: 1.4 }}>
          <p className="mb-8">Your Pixel Agents office now reacts in real-time:</p>
          <ul className="mb-8 pl-18 list-disc m-0">
            <li className="text-sm mb-2">Permission prompts appear instantly</li>
            <li className="text-sm mb-2">Turn completions detected the moment they happen</li>
            <li className="text-sm mb-2">Sound notifications play immediately</li>
          </ul>
          <p className="mb-12 text-text-muted">
            This works through Claude Code Hooks, small event listeners that notify Pixel Agents
            whenever something happens in your Claude sessions.
          </p>
          <div className="text-center">
            <button
              onClick={() => setIsHooksInfoOpen(false)}
              className="py-4 px-20 text-lg bg-accent text-white border-2 border-accent rounded-none cursor-pointer shadow-pixel"
            >
              Got it
            </button>
          </div>
          <p className="mt-8 text-xs text-text-muted text-center">
            To disable, go to Settings {'>'} Instant Detection
          </p>
        </div>
      </Modal>

      <BottomToolbar
        isEditMode={editor.isEditMode}
        onOpenClaude={editor.handleOpenClaude}
        onToggleEditMode={editor.handleToggleEditMode}
        isSettingsOpen={isSettingsOpen}
        onToggleSettings={() => setIsSettingsOpen((v) => !v)}
        workspaceFolders={workspaceFolders}
      />

      <VersionIndicator
        currentVersion={extensionVersion}
        lastSeenVersion={lastSeenVersion}
        onDismiss={handleWhatsNewDismiss}
        onOpenChangelog={handleOpenChangelog}
      />

      <ChangelogModal
        isOpen={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
        currentVersion={extensionVersion}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isDebugMode={isDebugMode}
        onToggleDebugMode={handleToggleDebugMode}
        alwaysShowOverlay={alwaysShowOverlay}
        onToggleAlwaysShowOverlay={handleToggleAlwaysShowOverlay}
        externalAssetDirectories={externalAssetDirectories}
        watchAllSessions={watchAllSessions}
        onToggleWatchAllSessions={() => {
          const newVal = !watchAllSessions;
          setWatchAllSessions(newVal);
          vscode.postMessage({ type: 'setWatchAllSessions', enabled: newVal });
        }}
        hooksEnabled={hooksEnabled}
        onToggleHooksEnabled={() => {
          const newVal = !hooksEnabled;
          setHooksEnabled(newVal);
          vscode.postMessage({ type: 'setHooksEnabled', enabled: newVal });
        }}
      />

      {showMigrationNotice && (
        <MigrationNotice onDismiss={() => setMigrationNoticeDismissed(true)} />
      )}
    </div>
  );
}

export default App;
