import React from "react";
import { Link, Route, Routes } from "react-router-dom";

import CoursePage from "./course/CoursePage";
import Home from "./Home";

/**
 * Top-level component: a header plus the page routes.
 *
 * csm_web's App.tsx works the same way, with many more routes. Each <Route> maps a URL path
 * to a component; `:id` is a URL parameter, read with `useParams()` (see CoursePage).
 */
const App = (): React.ReactElement => {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-title">
          Scheduler <span className="site-title-tag">lab</span>
        </Link>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses/:id" element={<CoursePage />} />
          <Route path="*" element={<h3>Page not found</h3>} />
        </Routes>
      </main>
    </>
  );
};
export default App;
