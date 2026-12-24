/*
 * A tiny in-memory stand-in for csm_web's Django API.
 *
 * Only the endpoints this lab needs exist. Data resets every time you restart `npm start`.
 * Responses are delayed a little so you can see your loading states.
 */
const express = require("express");
const { courses, sections, coordinatorOf } = require("./data");

const DELAY_MS = 400;

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Same idea as `Section.day_key` in csm_web: "Monday" or "Tuesday/Thursday". */
const dayKey = section =>
  [...new Set(section.spacetimes.map(st => st.dayOfWeek))]
    .sort()
    .map(day => DAY_NAMES[day - 1])
    .join("/");

/** Mirror of CourseViewSet.get_sections_by_day: { "Monday": [...], "Tuesday/Thursday": [...] } */
const sectionsByDay = courseId => {
  const grouped = {};
  sections
    .filter(section => section.courseId === courseId)
    .sort((a, b) => {
      const [stA, stB] = [a.spacetimes[0], b.spacetimes[0]];
      return stA.dayOfWeek - stB.dayOfWeek || stA.startTime.localeCompare(stB.startTime);
    })
    .forEach(section => {
      const key = dayKey(section);
      (grouped[key] = grouped[key] || []).push(section);
    });
  return grouped;
};

function mountMockApi(app) {
  const api = express.Router();
  api.use(express.json());
  api.use((req, res, next) => setTimeout(next, DELAY_MS));
  api.use((req, res, next) => {
    console.log(`[mock api] ${req.method} ${req.originalUrl}`);
    next();
  });

  const findCourse = (req, res) => {
    const course = courses.find(c => c.id === Number(req.params.id));
    if (!course) res.status(404).json({ detail: "Not found." });
    return course;
  };

  // GET /api/courses/
  api.get("/courses/", (req, res) => res.json(courses));

  // GET /api/courses/:id/
  api.get("/courses/:id/", (req, res) => {
    const course = findCourse(req, res);
    if (course) res.json(course);
  });

  // GET /api/courses/:id/sections/
  api.get("/courses/:id/sections/", (req, res) => {
    const course = findCourse(req, res);
    if (course) {
      res.json({ userIsCoordinator: coordinatorOf.has(course.id), sections: sectionsByDay(course.id) });
    }
  });

  // GET /api/sections/:id/
  api.get("/sections/:id/", (req, res) => {
    const section = sections.find(s => s.id === Number(req.params.id));
    if (!section) return res.status(404).json({ detail: "Not found." });
    res.json(section);
  });

  // PATCH /api/sections/:id/   body: { description: string }
  api.patch("/sections/:id/", (req, res) => {
    const section = sections.find(s => s.id === Number(req.params.id));
    if (!section) return res.status(404).json({ detail: "Not found." });
    if (!coordinatorOf.has(section.courseId)) {
      return res.status(403).json({ detail: "You do not have permission to perform this action." });
    }
    if (typeof req.body.description !== "string") {
      return res.status(400).json({ detail: "description must be a string" });
    }
    if (req.body.description.toLowerCase().includes("error")) {
      // handy for testing your error state: save a description containing the word "error".
      // (A 4xx, not a 5xx: see the "Errors" note in Problem 5 of the spec for why.)
      return res.status(400).json({ detail: "Simulated error" });
    }
    section.description = req.body.description;
    res.json(section);
  });

  api.use((req, res) => res.status(404).json({ detail: `No mock endpoint for ${req.method} ${req.originalUrl}` }));

  app.use("/api", api);
}

module.exports = { mountMockApi };
