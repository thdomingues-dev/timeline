import type { timelineItemsDataProps } from "../constants/timelineItems";

export default function assignLanes(
  items: timelineItemsDataProps[]
): timelineItemsDataProps[][] {
  const sortedItems = [...items].sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
  );
  const lanes: timelineItemsDataProps[][] = [];

  function assignItemToLane(item: timelineItemsDataProps) {
    for (const lane of lanes) {
      if (new Date(lane[lane.length - 1].end) < new Date(item.start)) {
        lane.push(item);
        return;
      }
    }
    lanes.push([item]);
  }

  for (const item of sortedItems) {
    assignItemToLane(item);
  }
  return lanes;
}
