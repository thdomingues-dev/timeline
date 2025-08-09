import { useEffect, useMemo, useState, useCallback } from "react";
import moment from "moment";
import timelineItemsData, {
  timelineItemsDataProps,
} from "../constants/timelineItems";
import assignLanes from "../utils/assignLanes";
import {
  daysBetweenInclusive,
  minMaxDate,
  formatYMD,
  loadItemsFromStorage,
  saveItemsToStorage,
  clearItemsFromStorage,
} from "../utils";
import { TimelineItem } from "../components/index";

function App() {
  const [zoomDaysPer100px, setZoomDaysPer100px] = useState<number>(7);
  const [items, setItems] = useState<timelineItemsDataProps[]>(() =>
    loadItemsFromStorage(timelineItemsData)
  );
  const [editingId, setEditingId] = useState<number | null>(null);

  const { lanes, minDate, maxDate, displayStart, displayEnd, totalDays } =
    useMemo(() => {
      const lanes = assignLanes(items);
      const { min, max } = minMaxDate(items);
      const displayStart = moment(min).startOf("isoWeek");
      const displayEnd = moment(max).endOf("isoWeek");
      const totalDays = displayEnd.diff(displayStart, "days") + 1;
      return {
        lanes,
        minDate: min,
        maxDate: max,
        displayStart,
        displayEnd,
        totalDays,
      };
    }, [items]);

  const pxPerDay = 100 / zoomDaysPer100px;
  const trackWidth = Math.max(600, Math.ceil(totalDays * pxPerDay));

  const gridLabels = useMemo(() => {
    const labels: { x: number; width: number; text: string }[] = [];
    const LABEL_FORMAT = "DD MMM YY";
    const start = displayStart.clone();
    const weekDays = 7;
    const weekWidth = Math.round(weekDays * pxPerDay);

    for (
      let d = start.clone();
      d.isSameOrBefore(displayEnd, "day");
      d.add(1, "week")
    ) {
      const daysFromStart = d.diff(displayStart, "days");
      labels.push({
        x: Math.round(daysFromStart * pxPerDay),
        width: weekWidth,
        text: d.clone().format(LABEL_FORMAT),
      });
    }
    return labels;
  }, [displayStart, displayEnd, pxPerDay]);

  const handleZoomIn = () => {
    setZoomDaysPer100px((z) => Math.max(3, z - 2));
  };

  const handleZoomOut = () => {
    setZoomDaysPer100px((z) => Math.min(60, z + 2));
  };

  const handleReset = () => {
    setItems(timelineItemsData);
    clearItemsFromStorage();
  };

  const handleItemChange = useCallback((updated: timelineItemsDataProps) => {
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  }, []);

  const handleStartEdit = (itemId: number) => {
    setEditingId(itemId);
  };

  const handleCommitEdit = (itemId: number, name: string) => {
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, name } : i)));
  };

  const handleEndEdit = () => {
    setEditingId(null);
  };

  useEffect(() => {
    saveItemsToStorage(items);
  }, [items]);

  return (
    <div className="timeline-container">
      <div className="timeline-header">
        <div>
          <h2>Timeline Airtable</h2>
          <div className="timeline-info">
            {items.length} Items | {lanes.length} Lanes | Range{" "}
            {formatYMD(minDate)} → {formatYMD(maxDate)}
          </div>
        </div>
        <div className="controls">
          <button onClick={handleZoomIn}>Zoom in</button>
          <button onClick={handleZoomOut}>Zoom out</button>
          <button onClick={handleReset}>Reset</button>
        </div>
      </div>

      <div className="timeline-track" style={{ width: "100%" }}>
        <div
          className="timeline-header-row"
          style={{
            width: trackWidth,
            gridTemplateColumns: gridLabels.map(() => "1fr").join(" "),
          }}
        >
          {gridLabels.map((g, idx) => (
            <div key={`header-${idx}`} className="column-header">
              {g.text}
            </div>
          ))}
        </div>
        <div className="timeline-content" style={{ width: trackWidth }}>
          <div
            className="grid"
            style={{
              width: trackWidth,
              gridTemplateColumns: gridLabels.map(() => "1fr").join(" "),
            }}
          >
            {gridLabels.map((g, idx) => (
              <div key={`grid-${idx}`} className="grid-col"></div>
            ))}
          </div>
          {lanes.map((lane, laneIndex) => (
            <div
              key={`lane-${laneIndex}`}
              className="lane"
              style={{
                top: `calc(${laneIndex} * (var(--lane-height) + var(--lane-gap)))`,
                width: trackWidth,
              }}
            >
              {lane.map((item) => {
                const startOffsetDays = moment(item.start).diff(
                  displayStart,
                  "days"
                );
                const itemDays = daysBetweenInclusive(item.start, item.end);
                const left = Math.max(
                  0,
                  Math.round(startOffsetDays * pxPerDay)
                );
                const width = Math.max(40, Math.round(itemDays * pxPerDay));
                return (
                  <TimelineItem
                    key={item.id}
                    item={item}
                    left={left}
                    width={width}
                    pxPerDay={pxPerDay}
                    onChange={handleItemChange}
                    editing={editingId === item.id}
                    onStartEdit={() => handleStartEdit(item.id)}
                    onCommitEdit={(name) => handleCommitEdit(item.id, name)}
                    onEndEdit={handleEndEdit}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
