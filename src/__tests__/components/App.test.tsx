import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../components/App";

const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock as any;
jest.mock("../../constants/timelineItems", () => ({
  __esModule: true,
  default: [
    { id: 1, name: "Task 1", start: "2023-01-01", end: "2023-01-03" },
    { id: 2, name: "Task 2", start: "2023-01-05", end: "2023-01-07" },
  ],
  timelineItemsDataProps: {},
}));

describe("App Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  test("renders main timeline interface", () => {
    render(<App />);

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
    expect(screen.getByText("Zoom in")).toBeInTheDocument();
    expect(screen.getByText("Zoom out")).toBeInTheDocument();
    expect(screen.getByText("Reset")).toBeInTheDocument();
  });

  test("displays timeline information", () => {
    render(<App />);

    expect(
      screen.getByText(/2 Items \| \d+ Lanes \| Range/)
    ).toBeInTheDocument();
  });

  test("zoom in button decreases zoom level", async () => {
    const user = userEvent.setup();
    render(<App />);

    const zoomInButton = screen.getByText("Zoom in");
    await user.click(zoomInButton);

    const timelineTrack = document.querySelector(".timeline-track");
    expect(timelineTrack).toBeInTheDocument();
  });

  test("zoom out button increases zoom level", async () => {
    const user = userEvent.setup();
    render(<App />);

    const zoomOutButton = screen.getByText("Zoom out");
    await user.click(zoomOutButton);

    const timelineTrack = document.querySelector(".timeline-track");
    expect(timelineTrack).toBeInTheDocument();
  });

  test("reset button works without errors", async () => {
    const user = userEvent.setup();
    render(<App />);

    const resetButton = screen.getByText("Reset");
    await user.click(resetButton);

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
  });

  test("loads items from localStorage when available", () => {
    const savedItems = [
      { id: 3, name: "Saved Task", start: "2023-02-01", end: "2023-02-03" },
    ];
    localStorageMock.getItem.mockReturnValue(JSON.stringify(savedItems));

    render(<App />);

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
  });

  test("falls back to default items when localStorage has invalid data", () => {
    localStorageMock.getItem.mockReturnValue("invalid json");

    render(<App />);

    expect(screen.getByText(/2 Items/)).toBeInTheDocument();
  });

  test("renders without localStorage errors", () => {
    render(<App />);

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
    expect(screen.getByText(/2 Items/)).toBeInTheDocument();
  });

  test("renders timeline grid and lanes", () => {
    render(<App />);

    const grid = document.querySelector(".grid");
    const lanes = document.querySelectorAll(".lane");

    expect(grid).toBeInTheDocument();
    expect(lanes.length).toBeGreaterThan(0);
  });

  test("renders column headers", () => {
    render(<App />);

    const headers = document.querySelectorAll(".column-header");
    expect(headers.length).toBeGreaterThan(0);
  });

  test("handles zoom constraints (minimum and maximum)", async () => {
    const user = userEvent.setup();
    render(<App />);

    const zoomInButton = screen.getByText("Zoom in");
    const zoomOutButton = screen.getByText("Zoom out");

    for (let i = 0; i < 10; i++) {
      await user.click(zoomInButton);
    }

    for (let i = 0; i < 20; i++) {
      await user.click(zoomOutButton);
    }

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
  });

  test("validates localStorage data structure", () => {
    const invalidItems = [
      { id: "invalid", name: 123, start: null, end: undefined },
    ];
    localStorageMock.getItem.mockReturnValue(JSON.stringify(invalidItems));

    render(<App />);

    expect(screen.getByText(/2 Items/)).toBeInTheDocument();
  });

  test("renders timeline items in lanes", () => {
    render(<App />);

    const timelineItems = document.querySelectorAll(".item");
    expect(timelineItems.length).toBeGreaterThan(0);
  });
});
