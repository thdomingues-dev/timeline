import assignLanes from "../../utils/assignLanes";
import { timelineItemsDataProps } from "../../constants/timelineItems";

describe("assignLanes", () => {
  test("should assign non-overlapping items to the same lane", () => {
    const items: timelineItemsDataProps[] = [
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
      { id: 2, name: "Task 2", start: "2023-01-05", end: "2023-01-07" },
    ];

    const result = assignLanes(items);
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(2);
    expect(result[0][0]).toEqual(items[0]);
    expect(result[0][1]).toEqual(items[1]);
  });

  test("should assign overlapping items to different lanes", () => {
    const items: timelineItemsDataProps[] = [
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-05" },
      { id: 2, name: "Task 2", start: "2023-01-03", end: "2023-01-07" },
    ];

    const result = assignLanes(items);
    expect(result).toHaveLength(2);
    expect(result[0]).toHaveLength(1);
    expect(result[1]).toHaveLength(1);
    expect(result[0][0]).toEqual(items[0]);
    expect(result[1][0]).toEqual(items[1]);
  });

  test("should handle items with adjacent dates (no overlap)", () => {
    const items: timelineItemsDataProps[] = [
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
      { id: 2, name: "Task 2", start: "2023-01-04", end: "2023-01-06" },
    ];

    const result = assignLanes(items);
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(2);
  });

  test("should handle complex overlapping scenarios", () => {
    const items: timelineItemsDataProps[] = [
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-05" },
      { id: 2, name: "Task 2", start: "2023-01-03", end: "2023-01-07" },
      { id: 3, name: "Task 3", start: "2023-01-06", end: "2023-01-08" },
      { id: 4, name: "Task 4", start: "2023-01-09", end: "2023-01-11" },
    ];

    const result = assignLanes(items);
    expect(result).toHaveLength(2);

    expect(result[0]).toHaveLength(3);
    expect(result[0][0].id).toBe(1);
    expect(result[0][1].id).toBe(3);
    expect(result[0][2].id).toBe(4);

    expect(result[1]).toHaveLength(1);
    expect(result[1][0].id).toBe(2);
  });

  test("should sort items by start date before assigning", () => {
    const items: timelineItemsDataProps[] = [
      { id: 3, name: "Task 3", start: "2023-01-05", end: "2023-01-07" },
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
      { id: 2, name: "Task 2", start: "2023-01-08", end: "2023-01-10" },
    ];

    const result = assignLanes(items);
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(3);

    expect(result[0][0].id).toBe(1);
    expect(result[0][1].id).toBe(3);
    expect(result[0][2].id).toBe(2);
  });

  test("should handle empty array", () => {
    const result = assignLanes([]);
    expect(result).toEqual([]);
  });

  test("should handle single item", () => {
    const items: timelineItemsDataProps[] = [
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
    ];

    const result = assignLanes(items);
    expect(result).toHaveLength(1);
    expect(result[0]).toHaveLength(1);
    expect(result[0][0]).toEqual(items[0]);
  });

  test("should handle same start date items", () => {
    const items: timelineItemsDataProps[] = [
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
      { id: 2, name: "Task 2", start: "2023-01-01", end: "2023-01-05" },
    ];

    const result = assignLanes(items);
    expect(result).toHaveLength(2);
    expect(result[0]).toHaveLength(1);
    expect(result[1]).toHaveLength(1);
  });
});
