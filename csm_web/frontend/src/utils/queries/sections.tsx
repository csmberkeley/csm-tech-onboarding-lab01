/**
 * Query hooks regarding sections.
 *
 * Problem 5: see onboarding/SPEC.md. This file mirrors csm_web's `utils/queries/sections.tsx`.
 */

import { useMutation, UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { fetchWithMethod, HTTP_METHODS } from "../api";
import { Section } from "../types";
import { handleError, handlePermissionsError, handleRetry, PermissionError, ServerError } from "./helpers";

/* ===== Mutations ===== */

export interface SectionUpdateMutationBody {
  description: string;
}

/**
 * Hook to update a section's description.
 *
 * `courseId` is the course the section belongs to; it's needed to invalidate the right queries.
 */
export const useSectionUpdateMutation = (
  sectionId: number,
  courseId: number
): UseMutationResult<Section, ServerError, SectionUpdateMutationBody> => {
  // BEGIN PROBLEM 5
  // A useMutation hook that PATCHes `sections/<sectionId>` with the body, and on success
  // invalidates ["sections", sectionId] and ["courses", courseId, "sections"].
  // useCourseSettingsMutation in courses.tsx is a complete example.
  throw new Error("Problem 5 not implemented: useSectionUpdateMutation");
  // END PROBLEM 5
};
