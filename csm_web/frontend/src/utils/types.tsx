/**
 * TypeScript types for API responses.
 *
 * These are copied (and trimmed) from csm_web's `utils/types.tsx`. The backend sends snake_case
 * JSON (`enrollment_start`), and djangorestframework-camel-case converts it to camelCase
 * (`enrollmentStart`) before it reaches us.
 */

export interface Spacetime {
  id: number;
  /** ISO day of the week: Monday = 1, ..., Sunday = 7 */
  dayOfWeek: number;
  /** "HH:MM:SS", in Pacific time */
  startTime: string;
  /** length in seconds */
  duration: number;
  location?: string;
}

export interface Mentor {
  id: number;
  name: string;
  email: string;
  section: number;
}

export interface Course {
  id: number;
  name: string;
  /** ISO datetime string */
  enrollmentStart: string;
  enrollmentOpen: boolean;
  userCanEnroll: boolean;
  isRestricted: boolean;
  wordOfTheDayLimit: string | null;
}

export interface Section {
  id: number;
  spacetimes: Spacetime[];
  mentor: Mentor;
  capacity: number;
  numStudentsEnrolled: number;
  description: string;
  /** the course's name, e.g. "CS61A" */
  course: string;
  courseRestricted: boolean;
  waitlistCapacity: number;
  numStudentsWaitlisted: number;
}
