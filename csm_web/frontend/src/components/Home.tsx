import React from "react";

import { useCourses } from "../utils/queries/courses";
import CourseList from "./CourseList";
import LoadingSpinner from "./LoadingSpinner";

/**
 * The home page: every course, with a search box.
 *
 * This component is complete. It shows the pattern almost every page in csm_web follows:
 * call a query hook, then render one thing while loading, another on error, and the real
 * content once the data is here. You'll write this pattern yourself in Problem 4.
 */
const Home = (): React.ReactElement => {
  const { data: courses, isSuccess, isError } = useCourses();

  let content: React.ReactElement;
  if (isSuccess) {
    content = <CourseList courses={courses} />;
  } else if (isError) {
    content = <h3>Courses not found</h3>;
  } else {
    content = <LoadingSpinner className="spinner-centered" />;
  }

  return (
    <div id="home-courses">
      <h3 className="page-title">Courses</h3>
      {content}
    </div>
  );
};
export default Home;
