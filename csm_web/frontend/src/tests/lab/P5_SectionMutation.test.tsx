/**
 * Problem 5: section update mutation. Run with: python3 grader -q 5
 */
import { act, renderHook, waitFor } from "@testing-library/react";

import * as api from "../../utils/api";
import { PermissionError } from "../../utils/queries/helpers";
import { useSectionUpdateMutation } from "../../utils/queries/sections";
import { fakeResponse, makeQueryWrapper, makeSection } from "../testUtils";

jest.mock("../../utils/api", () => ({
  ...jest.requireActual("../../utils/api"),
  fetchNormalized: jest.fn(),
  fetchWithMethod: jest.fn()
}));
const mockedApi = api as jest.Mocked<typeof api>;

describe("Problem 5: useSectionUpdateMutation", () => {
  it("sends a PATCH to sections/<id> with the body", async () => {
    const updated = makeSection({ id: 5, description: "New!" });
    mockedApi.fetchWithMethod.mockResolvedValue(fakeResponse(200, updated));
    const { wrapper } = makeQueryWrapper();

    const { result } = renderHook(() => useSectionUpdateMutation(5, 1), { wrapper });
    act(() => result.current.mutate({ description: "New!" }));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockedApi.fetchWithMethod).toHaveBeenCalledTimes(1);
    const [endpoint, method, body] = mockedApi.fetchWithMethod.mock.calls[0];
    expect(api.normalizeEndpoint(endpoint)).toBe("/api/sections/5/");
    expect(method).toBe(api.HTTP_METHODS.PATCH);
    expect(body).toEqual({ description: "New!" });
    expect(result.current.data).toEqual(updated);
  });

  it("invalidates the section and the course's section list on success", async () => {
    mockedApi.fetchWithMethod.mockResolvedValue(fakeResponse(200, makeSection({ id: 5 })));
    const { queryClient, wrapper } = makeQueryWrapper();
    // pretend these were fetched earlier
    queryClient.setQueryData(["sections", 5], "cached section");
    queryClient.setQueryData(["courses", 1, "sections"], "cached course 1 sections");
    queryClient.setQueryData(["courses", 2, "sections"], "cached course 2 sections");
    queryClient.setQueryData(["courses"], "cached courses");

    const { result } = renderHook(() => useSectionUpdateMutation(5, 1), { wrapper });
    act(() => result.current.mutate({ description: "x" }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const isStale = (key: unknown[]) => queryClient.getQueryState(key)?.isInvalidated;
    expect(isStale(["sections", 5])).toBe(true);
    expect(isStale(["courses", 1, "sections"])).toBe(true);
    // don't refetch things that didn't change
    expect(isStale(["courses", 2, "sections"])).toBe(false);
    expect(isStale(["courses"])).toBe(false);
  });

  it("surfaces a PermissionError on a 4xx response and invalidates nothing", async () => {
    mockedApi.fetchWithMethod.mockResolvedValue(fakeResponse(403));
    const { queryClient, wrapper } = makeQueryWrapper();
    queryClient.setQueryData(["sections", 5], "cached section");

    const { result } = renderHook(() => useSectionUpdateMutation(5, 1), { wrapper });
    act(() => result.current.mutate({ description: "x" }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(PermissionError);
    expect(queryClient.getQueryState(["sections", 5])?.isInvalidated).toBe(false);
  });
});
