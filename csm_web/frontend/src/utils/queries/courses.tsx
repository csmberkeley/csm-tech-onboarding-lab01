/**
 * Query hooks regarding courses.
 *
 * Problem 3: see onboarding/SPEC.md. This file mirrors csm_web's `utils/queries/courses.tsx`.
 */

import { useMutation, UseMutationResult, useQuery, useQueryClient, UseQueryResult } from "@tanstack/react-query";
import { fetchNormalized, fetchWithMethod, HTTP_METHODS } from "../api";
import { Course, Section } from "../types";
import { handleError, handlePermissionsError, handleRetry, PermissionError, ServerError } from "./helpers";

/* ===== Queries ===== */

/**
 * Hook to get a single course.
 *
 * EXAMPLE: this one is complete. Read it line by line before writing Problem 3.
 */
export const useCourse = (id: number): UseQueryResult<Course, ServerError> => {
  const queryResult = useQuery<Course, Error>(
    // the query key: React Query caches the result under this key
    ["courses", id],
    // the query function: fetch the data, or throw if something went wrong
    async () => {
      if (isNaN(id)) {
        throw new PermissionError("Invalid course id");
      }
      const response = await fetchNormalized(`/courses/${id}`);
      if (response.ok) {
        return await response.json();
      } else {
        // 4xx: throws a PermissionError (not retried; the component decides what to show)
        handlePermissionsError(response.status);
        // anything else (5xx): throw a ServerError (retried a few times)
        throw new ServerError(`Failed to fetch course ${id}`);
      }
    },
    { retry: handleRetry }
  );

  // rethrows unexpected errors so they aren't silently ignored
  handleError(queryResult);
  return queryResult;
};

/**
 * Hook to get all courses.
 */
export const useCourses = (): UseQueryResult<Course[], ServerError> => {
  // BEGIN PROBLEM 3a
  // Fetch "/courses" and cache it under the key ["courses"]. Model it on useCourse above.
  throw new Error("Problem 3a not implemented: useCourses");
  // END PROBLEM 3a
};

/**
 * Response from GET /api/courses/<id>/sections/.
 * `sections` maps a day key ("Monday", "Tuesday/Thursday", ...) to the sections meeting then.
 */
export interface CourseSectionsQueryResponse {
  sections: { [day: string]: Section[] };
  userIsCoordinator: boolean;
}

/**
 * Hook to get all sections for a course, grouped by day.
 */
export const useCourseSections = (id: number): UseQueryResult<CourseSectionsQueryResponse, ServerError> => {
  // BEGIN PROBLEM 3b
  // Fetch "/courses/<id>/sections" and cache it under ["courses", id, "sections"].
  // Don't fetch at all if `id` is NaN (hint: the `enabled` option).
  throw new Error("Problem 3b not implemented: useCourseSections");
  // END PROBLEM 3b
};

/* ===== Mutations ===== */

interface CourseSettingsMutationBody {
  wordOfTheDayLimit: string | null;
}

/**
 * Hook to update course settings.
 *
 * EXAMPLE for Problem 5: copied straight from csm_web. The mock API doesn't implement this
 * endpoint and nothing in the lab calls this hook; it's here so you can read a real mutation.
 */
export const useCourseSettingsMutation = (
  courseId: number
): UseMutationResult<Course, ServerError, CourseSettingsMutationBody> => {
  const queryClient = useQueryClient();
  const mutationResult = useMutation<Course, Error, CourseSettingsMutationBody>(
    async (body: CourseSettingsMutationBody) => {
      if (isNaN(courseId)) {
        throw new PermissionError("Invalid course id");
      }
      const response = await fetchWithMethod(`/courses/${courseId}/config`, HTTP_METHODS.PUT, body);
      if (response.ok) {
        return await response.json();
      } else {
        handlePermissionsError(response.status);
        throw new ServerError(`Failed to update course settings for course ${courseId}`);
      }
    },
    {
      onSuccess: () => {
        // the cached course data is now out of date, so mark it stale and refetch it
        queryClient.invalidateQueries(["courses"]);
      },
      retry: handleRetry
    }
  );

  handleError(mutationResult);
  return mutationResult;
};
