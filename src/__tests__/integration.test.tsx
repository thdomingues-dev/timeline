import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../components/App";

const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock as any;

describe("Timeline Application Integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  test("complete timeline workflow", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
    expect(screen.getByText(/Items \|.*Lanes \| Range/)).toBeInTheDocument();

    const zoomInButton = screen.getByText("Zoom in");
    const zoomOutButton = screen.getByText("Zoom out");

    await user.click(zoomInButton);
    await user.click(zoomOutButton);

    const timelineItems = document.querySelectorAll(".item");
    expect(timelineItems.length).toBeGreaterThan(0);

    if (timelineItems.length > 0) {
      await user.dblClick(timelineItems[0]);

      const input = document.querySelector(".name-input") as HTMLInputElement;
      if (input) {
        expect(input).toBeInTheDocument();

        await user.clear(input);
        await user.type(input, "Edited Task Name");
        await user.keyboard("{Enter}");
      }
    }

    const resetButton = screen.getByText("Reset");
    await user.click(resetButton);

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
  });

  test("responsive design elements are present", () => {
    render(<App />);

    expect(document.querySelector(".timeline-container")).toBeInTheDocument();
    expect(document.querySelector(".timeline-header")).toBeInTheDocument();
    expect(document.querySelector(".timeline-track")).toBeInTheDocument();
    expect(document.querySelector(".controls")).toBeInTheDocument();

    expect(document.querySelector(".grid")).toBeInTheDocument();
    expect(document.querySelector(".timeline-content")).toBeInTheDocument();
    expect(document.querySelector(".timeline-header-row")).toBeInTheDocument();
  });

  test("keyboard navigation works for buttons", async () => {
    const user = userEvent.setup();
    render(<App />);

    const zoomInButton = screen.getByText("Zoom in");

    await user.tab();
    expect(zoomInButton).toHaveFocus();

    await user.keyboard("{Enter}");

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
  });

  test("handles edge cases gracefully", () => {
    localStorageMock.getItem.mockReturnValue('{"invalid": "json"');

    expect(() => render(<App />)).not.toThrow();

    expect(screen.getByText("Timeline Airtable")).toBeInTheDocument();
  });

  test("timeline calculations work correctly", () => {
    render(<App />);

    const lanes = document.querySelectorAll(".lane");
    expect(lanes.length).toBeGreaterThan(0);

    const headers = document.querySelectorAll(".column-header");
    expect(headers.length).toBeGreaterThan(0);

    const timelineContent = document.querySelector(".timeline-content");
    expect(timelineContent).toBeInTheDocument();
  });
});
