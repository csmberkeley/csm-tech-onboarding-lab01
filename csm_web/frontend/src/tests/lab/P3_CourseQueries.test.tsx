/**
 * Problem 3: course query hooks. Run with: python3 grader -q 3
 */
import { renderHook, waitFor } from "@testing-library/react";

import * as api from "../../utils/api";
import { useCourses, useCourseSections } from "../../utils/queries/courses";
import { PermissionError } from "../../utils/queries/helpers";
import { fakeResponse, makeCourse, makeQueryWrapper, makeSection } from "../testUtils";

// Replace the real fetch wrappers with mocks we control.
jest.mock("../../utils/api", () => ({
  ...jest.requireActual("../../utils/api"),
  fetchNormalized: jest.fn(),
  fetchWithMethod: jest.fn()
}));
const mockedApi = api as jest.Mocked<typeof api>;

describe("Problem 3a: useCourses", () => {
  it("fetches /courses", async () => {
    const courses = [makeCourse({ id: 1 }), makeCourse({ id: 2, name: "CS61B" })];
    mockedApi.fetchNormalized.mockResolvedValue(fakeResponse(200, courses));
    const { wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useCourses(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(courses);
    expect(mockedApi.fetchNormalized).toHaveBeenCalledWith("/courses");
  });

  it("caches the result under the key ['courses']", async () => {
    const courses = [makeCourse()];
    mockedApi.fetchNormalized.mockResolvedValue(fakeResponse(200, courses));
    const { queryClient, wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useCourses(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(["courses"])).toEqual(courses);
  });

  it("surfaces a PermissionError on a 4xx response", async () => {
    mockedApi.fetchNormalized.mockResolvedValue(fakeResponse(403));
    const { wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useCourses(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(PermissionError);
  });
});

describe("Problem 3b: useCourseSections", () => {
  const response = { userIsCoordinator: true, sections: { Monday: [makeSection()] } };

  it("fetches /courses/<id>/sections", async () => {
    mockedApi.fetchNormalized.mockResolvedValue(fakeResponse(200, response));
    const { wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useCourseSections(3), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(response);
    expect(mockedApi.fetchNormalized).toHaveBeenCalledWith("/courses/3/sections");
  });

  it("caches the result under the key ['courses', id, 'sections']", async () => {
    mockedApi.fetchNormalized.mockResolvedValue(fakeResponse(200, response));
    const { queryClient, wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useCourseSections(3), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(["courses", 3, "sections"])).toEqual(response);
  });

  it("surfaces a PermissionError on a 4xx response", async () => {
    mockedApi.fetchNormalized.mockResolvedValue(fakeResponse(404));
    const { wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useCourseSections(999), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(PermissionError);
  });

  it("doesn't fetch at all when the id is NaN", async () => {
    const { wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useCourseSections(NaN), { wrapper });

    // give React Query a moment; it should stay idle
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(mockedApi.fetchNormalized).not.toHaveBeenCalled();
    expect(result.current.fetchStatus).toBe("idle");
  });
});
