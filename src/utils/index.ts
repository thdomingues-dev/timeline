import { timelineItemsDataProps } from "src/constants/timelineItems";
import moment from "moment";

export function daysBetweenInclusive(start: string, end: string): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const startDate = new Date(start);
  const endDate = new Date(end);
  return Math.max(
    1,
    Math.round((endDate.getTime() - startDate.getTime()) / msPerDay) + 1
  );
}

export function minMaxDate(items: timelineItemsDataProps[]) {
  const starts = items.map((i) => new Date(i.start).getTime());
  const ends = items.map((i) => new Date(i.end).getTime());
  return {
    min: new Date(Math.min(...starts)),
    max: new Date(Math.max(...ends)),
  };
}

export function addDays(date: Date, numDays: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + numDays);
  return d;
}

export function formatYMD(date: Date): string {
  return moment(date).format("YYYY-MM-DD");
}

export function addDaysStr(ymd: string, delta: number): string {
  return formatYMD(addDays(new Date(ymd), delta));
}

export * from "./localStorage";
