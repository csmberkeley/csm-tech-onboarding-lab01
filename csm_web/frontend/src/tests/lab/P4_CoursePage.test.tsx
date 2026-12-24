/**
 * Problem 4: CoursePage. Run with: python3 grader -q 4
 */
import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import React from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import CoursePage from "../../components/course/CoursePage";
import * as api from "../../utils/api";
import { Section } from "../../utils/types";
import { fakeResponse, makeCourse, makeQueryWrapper, makeSection } from "../testUtils";

jest.mock("../../utils/api", () => ({
  ...jest.requireActual("../../utils/api"),
  fetchNormalized: jest.fn(),
  fetchWithMethod: jest.fn()
}));
const mockedApi = api as jest.Mocked<typeof api>;

// Replace SectionCard with a stand-in that shows the props it got, so this problem doesn't depend on Problem 6.
jest.mock("../../components/course/SectionCard", () => ({
  __esModule: true,
  default: ({
    section,
    courseId,
    userIsCoordinator
  }: {
    section: Section;
    courseId: number;
    userIsCoordinator: boolean;
  }) => <div data-testid="section-card">{`section=${section.id} course=${courseId} coord=${userIsCoordinator}`}</div>
}));

/** Make the mocked API answer like the real one: /courses/<id> and /courses/<id>/sections. */
const mockBackend = (courseStatus: number, sectionsStatus: number, sectionsBody: unknown) => {
  mockedApi.fetchNormalized.mockImplementation(async (endpoint: string) => {
    if (/^\/?courses\/\d+\/sections\/?$/.test(endpoint)) return fakeResponse(sectionsStatus, sectionsBody);
    if (/^\/?courses\/\d+\/?$/.test(endpoint)) return fakeResponse(courseStatus, makeCourse({ id: 2, name: "CS61B" }));
    return fakeResponse(404);
  });
};

const renderPage = (path = "/courses/2") => {
  const { wrapper: QueryWrapper } = makeQueryWrapper();
  return render(
    <QueryWrapper>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/courses/:id" element={<CoursePage />} />
        </Routes>
      </MemoryRouter>
    </QueryWrapper>
  );
};

const SECTIONS = {
  userIsCoordinator: true,
  sections: {
    Monday: [makeSection({ id: 11 }), makeSection({ id: 12 })],
    "Tuesday/Thursday": [makeSection({ id: 13 })]
  }
};

describe("Problem 4: CoursePage", () => {
  it("shows a loading spinner while fetching", () => {
    mockedApi.fetchNormalized.mockReturnValue(new Promise(() => {})); // never resolves
    const { container } = renderPage();
    expect(container.querySelector(".sk-fading-circle")).toBeInTheDocument();
  });

  it("reads the course id from the URL", async () => {
    mockBackend(200, 200, SECTIONS);
    renderPage("/courses/2");
    await screen.findByRole("heading", { name: "CS61B sections" });
    expect(mockedApi.fetchNormalized).toHaveBeenCalledWith("/courses/2");
    expect(mockedApi.fetchNormalized).toHaveBeenCalledWith("/courses/2/sections");
  });

  it("shows a heading for each day, with that day's sections under it", async () => {
    mockBackend(200, 200, SECTIONS);
    const { container } = renderPage();

    await screen.findByRole("heading", { name: "CS61B sections" });
    const dayHeadings = screen.getAllByRole("heading", { level: 4 });
    expect(dayHeadings.map(h => h.textContent)).toEqual(["Monday", "Tuesday/Thursday"]);

    const groups = container.querySelectorAll(".section-day-group");
    expect(groups).toHaveLength(2);
    expect(within(groups[0] as HTMLElement).getAllByTestId("section-card")).toHaveLength(2);
    expect(within(groups[1] as HTMLElement).getAllByTestId("section-card")).toHaveLength(1);
  });

  it("passes section, courseId, and userIsCoordinator to each SectionCard", async () => {
    mockBackend(200, 200, SECTIONS);
    renderPage();
    const cards = await screen.findAllByTestId("section-card");
    expect(cards.map(c => c.textContent)).toEqual([
      "section=11 course=2 coord=true",
      "section=12 course=2 coord=true",
      "section=13 course=2 coord=true"
    ]);
  });

  it("says so when the course has no sections", async () => {
    mockBackend(200, 200, { userIsCoordinator: false, sections: {} });
    renderPage();
    expect(await screen.findByText("No sections yet")).toBeInTheDocument();
    expect(screen.queryByTestId("section-card")).not.toBeInTheDocument();
  });

  it("shows 'Course not found' when the course request fails", async () => {
    mockBackend(404, 200, SECTIONS);
    renderPage();
    expect(await screen.findByText("Course not found")).toBeInTheDocument();
  });

  it("shows 'Course not found' when the sections request fails", async () => {
    mockBackend(200, 404, {});
    renderPage();
    expect(await screen.findByText("Course not found")).toBeInTheDocument();
  });
});
