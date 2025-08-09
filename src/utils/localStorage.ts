import { timelineItemsDataProps } from "../constants/timelineItems";

const STORAGE_KEY = "timeline.items.v1";

const isValidTimelineItem = (item: any): item is timelineItemsDataProps => {
  return (
    item &&
    typeof item.id === "number" &&
    typeof item.start === "string" &&
    typeof item.end === "string" &&
    typeof item.name === "string"
  );
};

export const loadItemsFromStorage = (
  fallback: timelineItemsDataProps[]
): timelineItemsDataProps[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isValidTimelineItem)) {
      return parsed;
    }
  } catch (error) {
    console.warn("Failed to load items from localStorage:", error);
  }

  return fallback;
};

export const saveItemsToStorage = (items: timelineItemsDataProps[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save items to localStorage:", error);
  }
};

export const clearItemsFromStorage = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear items from localStorage:", error);
  }
};
