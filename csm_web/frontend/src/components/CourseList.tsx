import React, { useState } from "react";

import { Course } from "../utils/types";
import CourseCard from "./CourseCard";

interface CourseListProps {
  courses: Course[];
}

/**
 * A search box above a grid of course cards.
 *
 * Problem 2: see onboarding/SPEC.md.
 */
const CourseList = ({ courses }: CourseListProps): React.ReactElement => {
  // BEGIN PROBLEM 2a
  // 1. Keep the search box's text in state with useState.
  // 2. Compute `shownCourses`: the courses whose name contains the query (ignoring case and
  //    surrounding whitespace), sorted by name. Don't modify the `courses` prop!
  const shownCourses: Course[] = [];
  // END PROBLEM 2a

  return (
    <div className="course-list">
      {/* BEGIN PROBLEM 2b */}
      {/* Render a controlled search <input>, then either the empty-state message or one
          <CourseCard> per course in shownCourses (don't forget the `key` prop!). */}
      <p>Problem 2 not implemented</p>
      {/* END PROBLEM 2b */}
    </div>
  );
};
export default CourseList;
