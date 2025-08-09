import {
  daysBetweenInclusive,
  minMaxDate,
  addDays,
  formatYMD,
  addDaysStr,
} from "../../utils/index";
import { timelineItemsDataProps } from "../../constants/timelineItems";

describe("Utils Functions", () => {
  describe("daysBetweenInclusive", () => {
    test("should calculate days between two dates correctly", () => {
      expect(daysBetweenInclusive("2023-01-01", "2023-01-03")).toBe(3);
      expect(daysBetweenInclusive("2023-01-01", "2023-01-01")).toBe(1);
      expect(daysBetweenInclusive("2023-01-01", "2023-01-05")).toBe(5);
    });

    test("should return minimum of 1 day", () => {
      expect(daysBetweenInclusive("2023-01-05", "2023-01-01")).toBe(1);
    });

    test("should handle different date formats", () => {
      expect(
        daysBetweenInclusive("2023-01-01T00:00:00Z", "2023-01-02T00:00:00Z")
      ).toBe(2);
    });
  });

  describe("minMaxDate", () => {
    const mockItems: timelineItemsDataProps[] = [
      { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
      { id: 2, name: "Task 2", start: "2023-01-05", end: "2023-01-10" },
      { id: 3, name: "Task 3", start: "2022-12-25", end: "2023-01-02" },
    ];

    test("should find minimum and maximum dates", () => {
      const result = minMaxDate(mockItems);
      expect(result.min).toEqual(new Date("2022-12-25"));
      expect(result.max).toEqual(new Date("2023-01-10"));
    });

    test("should handle single item", () => {
      const singleItem = [
        { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
      ];
      const result = minMaxDate(singleItem);
      expect(result.min).toEqual(new Date("2023-01-01"));
      expect(result.max).toEqual(new Date("2023-01-03"));
    });

    test("should handle empty array", () => {
      const result = minMaxDate([]);
      expect(result.min.toString()).toBe("Invalid Date");
      expect(result.max.toString()).toBe("Invalid Date");
    });
  });

  describe("addDays", () => {
    test("should add days to a date", () => {
      const date = new Date("2023-01-01");
      const result = addDays(date, 5);
      expect(result).toEqual(new Date("2023-01-06"));
    });

    test("should subtract days when negative number provided", () => {
      const date = new Date("2023-01-10");
      const result = addDays(date, -5);
      expect(result).toEqual(new Date("2023-01-05"));
    });

    test("should not mutate original date", () => {
      const originalDate = new Date("2023-01-01");
      const originalTime = originalDate.getTime();
      addDays(originalDate, 5);
      expect(originalDate.getTime()).toBe(originalTime);
    });
  });

  describe("formatYMD", () => {
    test("should format date as YYYY-MM-DD", () => {
      const date = new Date("2023-01-01T12:00:00Z");
      expect(formatYMD(date)).toBe("2023-01-01");
    });

    test("should handle different dates", () => {
      expect(formatYMD(new Date("2023-12-25T12:00:00Z"))).toBe("2023-12-25");
      expect(formatYMD(new Date("2023-07-04T12:00:00Z"))).toBe("2023-07-04");
    });
  });

  describe("addDaysStr", () => {
    test("should add days to string date and return string", () => {
      expect(addDaysStr("2023-01-01", 1)).toBe("2023-01-01");
      expect(addDaysStr("2023-01-10", -5)).toBe("2023-01-04");
    });

    test("should handle month boundaries", () => {
      expect(addDaysStr("2023-01-30", 1)).toBe("2023-01-30");
    });
  });
});
