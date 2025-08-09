import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TimelineItem from "../../components/TimelineItem";
import { timelineItemsDataProps } from "../../constants/timelineItems";

const mockItem: timelineItemsDataProps = {
  id: 1,
  name: "Test Task",
  start: "2023-01-01",
  end: "2023-01-05",
};

const defaultProps = {
  item: mockItem,
  left: 100,
  width: 200,
  pxPerDay: 40,
  editing: false,
  onChange: jest.fn(),
  onStartEdit: jest.fn(),
  onCommitEdit: jest.fn(),
  onEndEdit: jest.fn(),
};

describe("TimelineItem", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders timeline item with correct content", () => {
    render(<TimelineItem {...defaultProps} />);

    expect(screen.getByText("Test Task")).toBeInTheDocument();
    expect(
      screen.getByTitle("Test Task (2023-01-01 → 2023-01-05)")
    ).toBeInTheDocument();
  });

  test("applies correct styles for position and size", () => {
    render(<TimelineItem {...defaultProps} />);

    const item = screen.getByTitle("Test Task (2023-01-01 → 2023-01-05)");
    expect(item).toHaveStyle({
      left: "100px",
      width: "200px",
    });
  });

  test("adds editing class when in editing mode", () => {
    render(<TimelineItem {...defaultProps} editing={true} />);

    const item = screen.getByTitle("Test Task (2023-01-01 → 2023-01-05)");
    expect(item).toHaveClass("item editing");
  });

  test("shows input field when editing", () => {
    render(<TimelineItem {...defaultProps} editing={true} />);

    const input = screen.getByDisplayValue("Test Task");
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass("name-input");
  });

  test("calls onStartEdit when double-clicked", async () => {
    const user = userEvent.setup();
    render(<TimelineItem {...defaultProps} />);

    const item = screen.getByTitle("Test Task (2023-01-01 → 2023-01-05)");
    await user.dblClick(item);

    expect(defaultProps.onStartEdit).toHaveBeenCalledTimes(1);
  });

  test("handles name editing with Enter key", async () => {
    const user = userEvent.setup();
    render(<TimelineItem {...defaultProps} editing={true} />);

    const input = screen.getByDisplayValue("Test Task");
    await user.clear(input);
    await user.type(input, "Updated Task");
    await user.keyboard("{Enter}");

    expect(defaultProps.onCommitEdit).toHaveBeenCalledWith("Updated Task");
    expect(defaultProps.onEndEdit).toHaveBeenCalledTimes(1);
  });

  test("handles name editing with blur", async () => {
    const user = userEvent.setup();
    render(<TimelineItem {...defaultProps} editing={true} />);

    const input = screen.getByDisplayValue("Test Task");
    await user.clear(input);
    await user.type(input, "Updated Task");

    fireEvent.blur(input);

    expect(defaultProps.onCommitEdit).toHaveBeenCalledWith("Updated Task");
    expect(defaultProps.onEndEdit).toHaveBeenCalledTimes(1);
  });

  test("cancels editing with Escape key", async () => {
    const user = userEvent.setup();
    render(<TimelineItem {...defaultProps} editing={true} />);

    const input = screen.getByDisplayValue("Test Task");
    await user.clear(input);
    await user.type(input, "Updated Task");
    await user.keyboard("{Escape}");

    expect(defaultProps.onCommitEdit).not.toHaveBeenCalled();
    expect(defaultProps.onEndEdit).toHaveBeenCalledTimes(1);
  });

  test("trims whitespace from name on commit", async () => {
    const user = userEvent.setup();
    render(<TimelineItem {...defaultProps} editing={true} />);

    const input = screen.getByDisplayValue("Test Task");
    await user.clear(input);
    await user.type(input, "  Updated Task  ");
    await user.keyboard("{Enter}");

    expect(defaultProps.onCommitEdit).toHaveBeenCalledWith("Updated Task");
  });

  test("falls back to original name if empty after trim", async () => {
    const user = userEvent.setup();
    render(<TimelineItem {...defaultProps} editing={true} />);

    const input = screen.getByDisplayValue("Test Task");
    await user.clear(input);
    await user.type(input, "   ");
    await user.keyboard("{Enter}");

    expect(defaultProps.onCommitEdit).toHaveBeenCalledWith("Test Task");
  });

  test("renders resize handles", () => {
    render(<TimelineItem {...defaultProps} />);

    const handles = document.querySelectorAll(".handle");
    expect(handles).toHaveLength(2);
    expect(handles[0]).toHaveClass("handle left");
    expect(handles[1]).toHaveClass("handle right");
  });

  test("prevents default behavior on mouse down events", () => {
    render(<TimelineItem {...defaultProps} />);

    const item = screen.getByTitle("Test Task (2023-01-01 → 2023-01-05)");
    const leftHandle = document.querySelector(".handle.left") as HTMLElement;
    const rightHandle = document.querySelector(".handle.right") as HTMLElement;

    const mouseDownEvent = new MouseEvent("mousedown", {
      button: 0,
      bubbles: true,
    });
    const preventDefaultSpy = jest.spyOn(mouseDownEvent, "preventDefault");
    const stopPropagationSpy = jest.spyOn(mouseDownEvent, "stopPropagation");

    fireEvent(item, mouseDownEvent);
    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(stopPropagationSpy).toHaveBeenCalled();
  });

  test("ignores non-left mouse button clicks", () => {
    render(<TimelineItem {...defaultProps} />);

    const item = screen.getByTitle("Test Task (2023-01-01 → 2023-01-05)");
    const rightClickEvent = new MouseEvent("mousedown", {
      button: 1,
      bubbles: true,
    });
    const preventDefaultSpy = jest.spyOn(rightClickEvent, "preventDefault");

    fireEvent(item, rightClickEvent);
    expect(preventDefaultSpy).not.toHaveBeenCalled();
  });
});
