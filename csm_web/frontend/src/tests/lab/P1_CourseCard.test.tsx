/**
 * Problem 1: CourseCard. Run with: python3 grader -q 1
 */
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";

import CourseCard from "../../components/CourseCard";
import { makeCourse } from "../testUtils";

const renderCard = (overrides = {}) =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CourseCard course={makeCourse(overrides)} />
    </MemoryRouter>
  );

describe("Problem 1: CourseCard", () => {
  it("shows the course name as a heading", () => {
    renderCard({ name: "CS61B" });
    expect(screen.getByRole("heading", { name: "CS61B" })).toBeInTheDocument();
  });

  it("links to the course's page", () => {
    renderCard({ id: 7 });
    expect(screen.getByRole("link")).toHaveAttribute("href", "/courses/7");
  });

  it("shows a Restricted badge only for restricted courses", () => {
    const { unmount } = renderCard({ isRestricted: true });
    expect(screen.getByText("Restricted")).toBeInTheDocument();
    unmount();

    renderCard({ isRestricted: false });
    expect(screen.queryByText("Restricted")).not.toBeInTheDocument();
  });

  it("says when enrollment is open", () => {
    renderCard({ enrollmentOpen: true });
    expect(screen.getByText("Enrollment open")).toBeInTheDocument();
  });

  it("shows the opening date when enrollment is closed", () => {
    renderCard({ enrollmentOpen: false, enrollmentStart: "2027-01-28T09:00:00-08:00" });
    expect(screen.getByText("Enrollment opens 1/28/2027")).toBeInTheDocument();
    expect(screen.queryByText("Enrollment open")).not.toBeInTheDocument();
  });
});
