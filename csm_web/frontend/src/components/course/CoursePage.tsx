import React from "react";
import { Link, useParams } from "react-router-dom";

import { useCourse, useCourseSections } from "../../utils/queries/courses";
import LoadingSpinner from "../LoadingSpinner";
import SectionCard from "./SectionCard";

/**
 * The page for one course (`/courses/:id`): every section, grouped by day.
 *
 * Problem 4: see onboarding/SPEC.md.
 */
const CoursePage = (): React.ReactElement => {
  // BEGIN PROBLEM 4
  // 1. Read the `id` URL parameter with useParams() and turn it into a number.
  // 2. Call useCourse and useCourseSections.
  // 3. Set `content` to: "Course not found" on error, a spinner while loading, otherwise the
  //    page title and one group per day (see the spec for the exact markup).
  const content = <p>Problem 4 not implemented</p>;
  // END PROBLEM 4

  return (
    <div id="course-page">
      <Link to="/" className="back-link">
        &larr; All courses
      </Link>
      {content}
    </div>
  );
};
export default CoursePage;
