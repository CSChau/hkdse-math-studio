import React, { useState } from 'react';
import { Check, GripHorizontal, Hand, RotateCcw, X } from 'lucide-react';
import type { DragDropSlot, DragDropSpec, DragDropTile, GradeResult, Language } from '../types';
import { MathExpression, MathText } from './MathText';
import { playSubtleChime } from '../utils/sound';

interface DragDropBuilderProps {
  spec: DragDropSpec;
  language: Language;
  placedTileIds: Record<string, string | null>;
  onChange: (next: Record<string, string | null>) => void;
  disabled: boolean;
  gradeResult: GradeResult | null;
  soundEnabled: boolean;
}

/**
 * Evaluates per-slot correctness (accounting for order-insensitive groups)
 * so incorrect submissions show clear, non-color-only visual cues per slot.
 */
function getSlotStatus(
  slot: DragDropSlot,
  placedTileIds: Record<string, string | null>,
  gradeResult: GradeResult | null
): 'idle' | 'correct' | 'incorrect' {
  if (!gradeResult || gradeResult.status === 'invalid_syntax') return 'idle';
  if (gradeResult.status === 'correct') return 'correct';

  const placedId = placedTileIds[slot.id];
  if (!placedId) return 'incorrect';

  if (slot.orderInsensitiveGroup) {
    return slot.acceptedTileIds.includes(placedId) ? 'correct' : 'incorrect';
  }
  return slot.acceptedTileIds.includes(placedId) ? 'correct' : 'incorrect';
}

export const DragDropBuilder: React.FC<DragDropBuilderProps> = ({
  spec,
  language,
  placedTileIds,
  onChange,
  disabled,
  gradeResult,
  soundEnabled,
}) => {
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [focusedSlotId, setFocusedSlotId] = useState<string | null>(null);

  const tileMap = new Map<string, DragDropTile>(spec.tiles.map((t) => [t.id, t]));
  const usedTileIds = new Set(
    Object.values(placedTileIds).filter((id): id is string => Boolean(id))
  );

  // Determine the active target slot for 1-tap tile placement
  const activeTargetSlotId =
    focusedSlotId && !placedTileIds[focusedSlotId]
      ? focusedSlotId
      : spec.slots.find((s) => !placedTileIds[s.id])?.id ?? spec.slots[0]?.id ?? null;

  const placeTileInSlot = (tileId: string, targetSlotId: string) => {
    if (disabled) return;
    const next: Record<string, string | null> = { ...placedTileIds };
    // Remove tile from any previous slot it occupied
    for (const s of spec.slots) {
      if (next[s.id] === tileId) {
        next[s.id] = null;
      }
    }
    next[targetSlotId] = tileId;
    onChange(next);
    playSubtleChime('tile_pop', soundEnabled);

    // Move focus to the next remaining empty slot smoothly
    const nextEmpty = spec.slots.find((s) => !next[s.id]);
    setFocusedSlotId(nextEmpty?.id ?? null);
  };

  const handleTapTileFromTray = (tileId: string) => {
    if (disabled) return;
    const target = activeTargetSlotId;
    if (!target) return;
    placeTileInSlot(tileId, target);
  };

  const handleTapSlot = (slotId: string) => {
    if (disabled) return;
    if (placedTileIds[slotId]) {
      // One tap removes tile back to tray and focuses this slot for immediate replacement
      onChange({ ...placedTileIds, [slotId]: null });
      setFocusedSlotId(slotId);
      playSubtleChime('tile_pop', soundEnabled);
    } else {
      setFocusedSlotId(slotId);
    }
  };

  const handleClearAll = () => {
    if (disabled) return;
    const cleared: Record<string, string | null> = {};
    for (const s of spec.slots) cleared[s.id] = null;
    onChange(cleared);
    setFocusedSlotId(spec.slots[0]?.id ?? null);
  };

  const renderTileContent = (tile: DragDropTile) =>
    tile.label ? (
      <span className="text-sm font-bold">{tile.label[language]}</span>
    ) : (
      <MathExpression latex={tile.latex} />
    );

  const renderSlotBox = (slot: DragDropSlot, index: number) => {
    const placedId = placedTileIds[slot.id] ?? null;
    const placedTile = placedId ? tileMap.get(placedId) ?? null : null;
    const status = getSlotStatus(slot, placedTileIds, gradeResult);
    const isDropTarget = dragOverSlotId === slot.id;
    const isActiveFocus = !disabled && !placedTile && activeTargetSlotId === slot.id;

    let slotStyle = 'border-dashed border-[#94A3B8] bg-[#FAF9F6] text-[#526277]';
    if (status === 'correct') {
      slotStyle = 'border-solid border-[#0F766E] bg-[#ECFDF5] text-[#065F46] ring-2 ring-[#0F766E]/30';
    } else if (status === 'incorrect') {
      slotStyle = 'border-solid border-[#BE123C] bg-[#FFF1F2] text-[#9F1239] ring-2 ring-[#BE123C]/25';
    } else if (isDropTarget) {
      slotStyle = 'border-solid border-[#0F766E] bg-[#ECFDF5] ring-2 ring-[#0F766E]/40 scale-[1.02]';
    } else if (placedTile) {
      slotStyle = 'border-solid border-[#141E28] bg-white text-[#141E28] shadow-xs hover:border-[#BE123C]';
    } else if (isActiveFocus) {
      slotStyle = 'border-dashed border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] ring-2 ring-[#0F766E]/25';
    }

    return (
      <button
        key={slot.id}
        id={`dd-slot-${slot.id}`}
        type="button"
        disabled={disabled}
        onClick={() => handleTapSlot(slot.id)}
        onDragOver={(e) => {
          if (disabled) return;
          e.preventDefault();
          setDragOverSlotId(slot.id);
        }}
        onDragLeave={() => {
          if (dragOverSlotId === slot.id) setDragOverSlotId(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragOverSlotId(null);
          const droppedId = e.dataTransfer.getData('text/plain') || draggingTileId;
          if (droppedId && tileMap.has(droppedId)) {
            placeTileInSlot(droppedId, slot.id);
          }
          setDraggingTileId(null);
        }}
        aria-label={
          placedTile
            ? `${slot.label?.[language] ?? `Slot ${index + 1}`}: filled. Tap to remove.`
            : `${slot.label?.[language] ?? `Slot ${index + 1}`}: empty drop zone.`
        }
        className={`relative flex min-h-[52px] min-w-[96px] items-center justify-center gap-2 rounded-xl border-2 px-3.5 py-2.5 text-base font-bold transition-all ${slotStyle} ${
          disabled ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        {placedTile ? (
          <>
            <span className="math-scroll-safe">{renderTileContent(placedTile)}</span>
            {status === 'correct' && (
              <Check className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
            )}
            {status === 'incorrect' && (
              <X className="h-4 w-4 shrink-0 text-[#BE123C]" aria-hidden="true" />
            )}
            {!disabled && status === 'idle' && (
              <span className="ml-0.5 rounded-full bg-[#EFEDE6] p-0.5 text-[#526277]" aria-hidden="true">
                <X className="h-3 w-3" />
              </span>
            )}
          </>
        ) : (
          <span className="text-xs font-semibold">
            {isDropTarget
              ? language === 'en'
                ? 'Drop here'
                : '放於此處'
              : language === 'en'
                ? `Tap tile #${index + 1}`
                : `放入方塊 ${index + 1}`}
          </span>
        )}
      </button>
    );
  };

  const filledCount = spec.slots.filter((s) => Boolean(placedTileIds[s.id])).length;

  return (
    <div id="drag-drop-builder" className="mt-5 space-y-4">
      {/* Compact Instruction Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[#3E4C5E]">
          <Hand className="h-4 w-4 shrink-0 text-[#0F766E]" />
          <span className="font-medium">
            <MathText text={spec.instruction[language]} />
          </span>
        </div>

        {!disabled && filledCount > 0 && (
          <button
            id="dd-clear-all-btn"
            type="button"
            onClick={handleClearAll}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-bold text-[#3E4C5E] hover:border-[#141E28] hover:text-[#141E28] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{language === 'en' ? 'Clear' : '清空'}</span>
          </button>
        )}
      </div>

      {/* Answer Drop Area */}
      <div className="rounded-2xl border border-[#E2DFD6] bg-[#F6F5F0]/75 p-4">
        {spec.layout === 'fraction' && spec.slots.length === 2 ? (
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="flex flex-col items-center gap-1">
              {spec.slots[0].label && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#526277]">
                  {spec.slots[0].label[language]}
                </span>
              )}
              {renderSlotBox(spec.slots[0], 0)}
            </div>
            <div className="h-[2.5px] w-44 rounded-full bg-[#141E28]" aria-hidden="true" />
            <div className="flex flex-col items-center gap-1">
              {renderSlotBox(spec.slots[1], 1)}
              {spec.slots[1].label && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#526277]">
                  {spec.slots[1].label[language]}
                </span>
              )}
            </div>
          </div>
        ) : spec.layout === 'labeled_rows' ? (
          <div className="space-y-3">
            {spec.slots.map((slot, idx) => (
              <div
                key={slot.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[#E2DFD6] bg-white p-3 sm:flex-row sm:items-center"
              >
                <span className="text-xs font-bold text-[#141E28] sm:text-sm">
                  {slot.label ? slot.label[language] : `Slot ${idx + 1}`}
                </span>
                <div className="flex items-center gap-2">
                  {slot.prefixLatex && <MathExpression latex={slot.prefixLatex} />}
                  {renderSlotBox(slot, idx)}
                  {slot.suffixLatex && <MathExpression latex={slot.suffixLatex} />}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Inline mathematical assembly bar */
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {spec.slots.map((slot, idx) => (
              <div key={slot.id} className="flex flex-col items-center gap-1">
                {slot.label && (
                  <span className="text-[11px] font-semibold text-[#526277]">
                    {slot.label[language]}
                  </span>
                )}
                <div className="flex items-center gap-2">
                  {slot.prefixLatex && (
                    <span className="text-base font-bold text-[#141E28]">
                      <MathExpression latex={slot.prefixLatex} />
                    </span>
                  )}
                  {renderSlotBox(slot, idx)}
                  {slot.suffixLatex && (
                    <span className="text-base font-bold text-[#141E28]">
                      <MathExpression latex={slot.suffixLatex} />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Draggable & 1-Tap Math Tile Tray */}
      <div>
        <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#526277]">
          <span className="inline-flex items-center gap-1.5">
            <GripHorizontal className="h-3.5 w-3.5 text-[#0F766E]" />
            <span>
              {language === 'en'
                ? 'Math Tiles — Tap or Drag into Slots'
                : '數學方塊——點按或拖放至答案格'}
            </span>
          </span>
          <span className="font-mono-math">
            {filledCount}/{spec.slots.length}
          </span>
        </div>

        <div
          id="dd-tile-tray"
          className="flex flex-wrap gap-2.5 rounded-2xl border border-[#E2DFD6] bg-white p-3.5"
        >
          {spec.tiles.map((tile) => {
            const isUsed = usedTileIds.has(tile.id);
            return (
              <button
                key={tile.id}
                id={`dd-tile-${tile.id}`}
                type="button"
                disabled={disabled || isUsed}
                draggable={!disabled && !isUsed}
                onDragStart={(e) => {
                  if (disabled || isUsed) return;
                  setDraggingTileId(tile.id);
                  e.dataTransfer.setData('text/plain', tile.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragEnd={() => {
                  setDraggingTileId(null);
                  setDragOverSlotId(null);
                }}
                onClick={() => handleTapTileFromTray(tile.id)}
                className={`inline-flex min-h-[48px] min-w-[68px] items-center justify-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-base font-bold transition-all ${
                  isUsed
                    ? 'border-dashed border-[#E2DFD6] bg-[#F6F5F0] text-[#94A3B8] opacity-45 cursor-default'
                    : disabled
                      ? 'border-[#E2DFD6] bg-[#FAF9F6] text-[#526277] cursor-default'
                      : 'border-[#CBD5E1] bg-[#FAF9F6] text-[#141E28] shadow-xs hover:border-[#0F766E] hover:bg-[#ECFDF5]/60 active:scale-95 cursor-grab active:cursor-grabbing'
                }`}
              >
                <span className="math-scroll-safe">{renderTileContent(tile)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
