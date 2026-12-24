/*
 * Fake data for the mock API. The shapes match what csm_web's Django API returns
 * (after djangorestframework-camel-case turns snake_case into camelCase).
 *
 * Feel free to add courses or sections here to try things out.
 */

const courses = [
  {
    id: 1,
    name: "CS61A",
    enrollmentStart: "2026-08-20T09:00:00-07:00",
    enrollmentOpen: true,
    userCanEnroll: true,
    isRestricted: false,
    wordOfTheDayLimit: null
  },
  {
    id: 2,
    name: "CS61B",
    enrollmentStart: "2026-08-22T09:00:00-07:00",
    enrollmentOpen: true,
    userCanEnroll: true,
    isRestricted: false,
    wordOfTheDayLimit: null
  },
  {
    id: 3,
    name: "CS61C",
    enrollmentStart: "2027-01-28T09:00:00-08:00",
    enrollmentOpen: false,
    userCanEnroll: false,
    isRestricted: false,
    wordOfTheDayLimit: null
  },
  {
    id: 4,
    name: "CS70",
    enrollmentStart: "2026-08-25T09:00:00-07:00",
    enrollmentOpen: true,
    userCanEnroll: true,
    isRestricted: true,
    wordOfTheDayLimit: null
  },
  {
    id: 5,
    name: "EECS16A",
    enrollmentStart: "2027-01-30T09:00:00-08:00",
    enrollmentOpen: false,
    userCanEnroll: false,
    isRestricted: true,
    wordOfTheDayLimit: null
  }
];

/** The mock user coordinates these courses, so they can edit section descriptions there. */
const coordinatorOf = new Set([1, 4]);

let nextId = 100;
const spacetime = (dayOfWeek, startTime, location, duration = 3600) => ({
  id: nextId++,
  dayOfWeek, // ISO day of week: Monday = 1, ..., Sunday = 7
  startTime, // "HH:MM:SS", Pacific time
  duration, // seconds
  location
});

const mentors = ["Oski Bear", "Ada Lovelace", "Alan Turing", "Grace Hopper", "Barbara Liskov", "Edsger Dijkstra"];

const sections = [
  // CS61A
  { course: 1, spacetimes: [spacetime(1, "10:00:00", "Soda 380")], capacity: 6, enrolled: 4, description: "" },
  { course: 1, spacetimes: [spacetime(1, "15:30:00", "Cory 241")], capacity: 6, enrolled: 6, description: "" },
  {
    course: 1,
    spacetimes: [spacetime(2, "12:00:00", "Online")],
    capacity: 4,
    enrolled: 1,
    description: "Online section"
  },
  {
    course: 1,
    spacetimes: [spacetime(2, "17:00:00", "Soda 405"), spacetime(4, "17:00:00", "Soda 405")],
    capacity: 5,
    enrolled: 3,
    description: "Twice a week"
  },
  // CS61B
  { course: 2, spacetimes: [spacetime(3, "11:00:00", "Evans 9")], capacity: 6, enrolled: 2, description: "" },
  {
    course: 2,
    spacetimes: [spacetime(5, "14:00:00", "Wheeler 108", 5400)],
    capacity: 6,
    enrolled: 5,
    description: "Extended section"
  },
  // CS61C has no sections yet
  // CS70
  { course: 4, spacetimes: [spacetime(1, "18:00:00", "Etcheverry 3107")], capacity: 5, enrolled: 5, description: "" },
  {
    course: 4,
    spacetimes: [spacetime(3, "09:00:00", "Dwinelle 79")],
    capacity: 5,
    enrolled: 0,
    description: "Transfer students welcome"
  },
  // EECS16A
  { course: 5, spacetimes: [spacetime(4, "13:00:00", "Cory 521")], capacity: 6, enrolled: 3, description: "" }
].map((section, i) => {
  const course = courses.find(c => c.id === section.course);
  const id = i + 1;
  return {
    id,
    spacetimes: section.spacetimes,
    mentor: { id: 200 + id, name: mentors[i % mentors.length], email: "", section: id },
    capacity: section.capacity,
    numStudentsEnrolled: section.enrolled,
    description: section.description,
    course: course.name,
    courseId: course.id,
    courseRestricted: course.isRestricted,
    waitlistCapacity: 3,
    numStudentsWaitlisted: 0
  };
});

module.exports = { courses, sections, coordinatorOf };
