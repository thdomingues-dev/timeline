import React, { useCallback, useEffect, useRef, useState, memo } from "react";
import { timelineItemsDataProps } from "../constants/timelineItems";

import { addDaysStr } from "../utils";

type TimelineItemComponentProps = {
  item: timelineItemsDataProps;
  left: number;
  width: number;
  pxPerDay: number;
  editing: boolean;
  onChange: (item: timelineItemsDataProps) => void;
  onStartEdit: () => void;
  onCommitEdit: (name: string) => void;
  onEndEdit: () => void;
};

function TimelineItem({
  item,
  left,
  width,
  pxPerDay,
  onChange,
  editing,
  onStartEdit,
  onCommitEdit,
  onEndEdit,
}: TimelineItemComponentProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<null | {
    type: "move" | "resize-left" | "resize-right";
    startClientX: number;
    original: timelineItemsDataProps;
  }>(null);

  const toDays = useCallback(
    (px: number) => Math.round(px / pxPerDay),
    [pxPerDay]
  );

  const startDrag = useCallback(
    (type: "move" | "resize-left" | "resize-right", startClientX: number) => {
      dragStateRef.current = { type, startClientX, original: { ...item } };
    },
    [item]
  );

  const onMouseDownMove = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      startDrag("move", e.clientX);
      e.stopPropagation();
      e.preventDefault();
    },
    [startDrag]
  );

  const onMouseDownLeft = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      startDrag("resize-left", e.clientX);
      e.stopPropagation();
      e.preventDefault();
    },
    [startDrag]
  );

  const onMouseDownRight = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      startDrag("resize-right", e.clientX);
      e.stopPropagation();
      e.preventDefault();
    },
    [startDrag]
  );

  const [tempName, setTempName] = useState(item.name);
  useEffect(() => setTempName(item.name), [item.name]);

  const handleDoubleClick = () => {
    onStartEdit?.();
  };

  const handleTempNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempName(e.target.value);
  };

  const handleInputBlur = () => {
    onCommitEdit?.(tempName.trim() || item.name);
    onEndEdit?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onCommitEdit?.(tempName.trim() || item.name);
      onEndEdit?.();
    }
    if (e.key === "Escape") {
      onEndEdit?.();
    }
  };

  useEffect(() => {
    function onMouseMove(e: MouseEvent) {
      const state = dragStateRef.current;
      if (!state) return;
      const deltaPx = e.clientX - state.startClientX;
      const deltaDays = toDays(deltaPx);
      const originalStart = state.original.start;
      const originalEnd = state.original.end;
      if (state.type === "move") {
        onChange({
          ...item,
          start: addDaysStr(originalStart, deltaDays),
          end: addDaysStr(originalEnd, deltaDays),
        });
      } else if (state.type === "resize-left") {
        const newStart = addDaysStr(originalStart, deltaDays);
        const clamped =
          new Date(newStart) > new Date(originalEnd) ? originalEnd : newStart;
        onChange({ ...item, start: clamped });
      } else if (state.type === "resize-right") {
        const newEnd = addDaysStr(originalEnd, deltaDays);
        const clamped =
          new Date(newEnd) < new Date(originalStart) ? originalStart : newEnd;
        onChange({ ...item, end: clamped });
      }
    }
    function onMouseUp() {
      dragStateRef.current = null;
    }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [item, onChange, toDays]);

  return (
    <div
      ref={ref}
      className={`item${editing ? " editing" : ""}`}
      style={{ left, width }}
      title={`${item.name} (${item.start} → ${item.end})`}
      onDoubleClick={handleDoubleClick}
      onMouseDown={onMouseDownMove}
    >
      <div className="handle left" onMouseDown={onMouseDownLeft} />
      {editing ? (
        <input
          className="name-input"
          autoFocus
          value={tempName}
          onChange={handleTempNameChange}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <div className="label">{item.name}</div>
      )}
      <div className="handle right" onMouseDown={onMouseDownRight} />
    </div>
  );
}

export default memo(TimelineItem);
