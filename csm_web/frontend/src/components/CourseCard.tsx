import React from "react";
import { Link } from "react-router-dom";

import { formatDate } from "../utils/datetime";
import { Course } from "../utils/types";

interface CourseCardProps {
  course: Course;
}

/**
 * A card on the home page for a single course. Clicking it opens the course's page.
 *
 * Problem 1: see onboarding/SPEC.md.
 */
const CourseCard = ({ course }: CourseCardProps): React.ReactElement => {
  // BEGIN PROBLEM 1
  // Return a <Link> to this course's page containing:
  //   - an <h3> with the course name
  //   - a "Restricted" badge, only if the course is restricted
  //   - a <p> with the enrollment status ("Enrollment open" / "Enrollment opens <date>")
  // Suggested classNames (styles already exist in css/styles.scss): course-card,
  // course-card-name, course-card-badge, course-card-status
  return <div className="course-card">Problem 1 not implemented ({course.name})</div>;
  // END PROBLEM 1
};
export default CourseCard;
