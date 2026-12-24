/**
 * Problem 2: CourseList. Run with: python3 grader -q 2
 */
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";

import CourseList from "../../components/CourseList";
import { Course } from "../../utils/types";
import { makeCourse } from "../testUtils";

// Replace CourseCard with a stand-in, so this problem doesn't depend on Problem 1.
jest.mock("../../components/CourseCard", () => ({
  __esModule: true,
  default: ({ course }: { course: Course }) => <div data-testid="course-card">{course.name}</div>
}));

const COURSES = [
  makeCourse({ id: 1, name: "CS70" }),
  makeCourse({ id: 2, name: "CS61B" }),
  makeCourse({ id: 3, name: "EECS16A" }),
  makeCourse({ id: 4, name: "CS61A" })
];

const renderList = (courses: Course[] = COURSES) =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CourseList courses={courses} />
    </MemoryRouter>
  );

const shownNames = () => screen.queryAllByTestId("course-card").map(card => card.textContent);

const search = (text: string) =>
  fireEvent.change(screen.getByRole("searchbox", { name: "Search courses" }), { target: { value: text } });

describe("Problem 2: CourseList", () => {
  it("renders one card per course, sorted by name", () => {
    renderList();
    expect(shownNames()).toEqual(["CS61A", "CS61B", "CS70", "EECS16A"]);
  });

  it("doesn't modify the courses prop", () => {
    // Object.freeze makes the array read-only: calling .sort() on it directly throws.
    renderList(Object.freeze([...COURSES]) as Course[]);
    expect(shownNames()).toHaveLength(4);
  });

  it("has a controlled search box that starts empty", () => {
    renderList();
    const input = screen.getByRole("searchbox", { name: "Search courses" });
    expect(input).toHaveValue("");
    search("61");
    expect(input).toHaveValue("61");
  });

  it("filters courses by name as you type", () => {
    renderList();
    search("61");
    expect(shownNames()).toEqual(["CS61A", "CS61B"]);
  });

  it("ignores case and surrounding whitespace", () => {
    renderList();
    search("  eecs ");
    expect(shownNames()).toEqual(["EECS16A"]);
  });

  it("shows a message when nothing matches", () => {
    renderList();
    search("Math");
    expect(shownNames()).toEqual([]);
    expect(screen.getByText('No courses match "Math"')).toBeInTheDocument();
  });

  it("doesn't show the message when something matches", () => {
    renderList();
    expect(screen.queryByText(/No courses match/)).not.toBeInTheDocument();
  });
});
