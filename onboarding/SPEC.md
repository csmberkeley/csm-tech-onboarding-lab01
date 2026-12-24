# Lab 1: React Warm-up 🐻

> _Before you touch Scheduler, build a tiny one._

This lab is a short (about 2–3 hours), frontend-only warm-up for
[Project 1](https://github.com/csmberkeley/csm-tech-onboarding-proj1). You'll build a two-page
mini Scheduler: a searchable list of courses, and a course page whose sections coordinators can
edit.

It uses **the same stack, conventions and file layout as
[`csm_web`](https://github.com/csmberkeley/csm_web)'s frontend**:

- **React 18** function components and hooks
- **TypeScript**
- **React Router v6** for pages and URLs
- **React Query v4** (`@tanstack/react-query`) for talking to the API
- **Jest + React Testing Library** for tests

There's no Django, Postgres or Docker. A small mock API (`mock_api/`) stands in for the backend
and returns the same JSON shapes as the real one, so everything you write here carries straight
over to `csm_web`.

---

## Table of Contents

- [Logistics](#logistics)
- [Setup](#setup)
- [How the app fits together](#how-the-app-fits-together)
- [Part A: Components](#part-a-components) (Problems 1–2)
- [Part B: Data fetching](#part-b-data-fetching) (Problems 3–4)
- [Part C: Mutations](#part-c-mutations) (Problems 5–6)
- [Submitting](#submitting)
- [Appendix: Map to csm_web](#appendix-map-to-csm_web)
- [Appendix: Troubleshooting](#appendix-troubleshooting)

---

## Logistics

|            |                                                              |
| ---------- | ------------------------------------------------------------ |
| **Points** | 10 total                                                     |
| **Submit** | A pull request in **your private copy** of this repo         |
| **Help**   | Ask in the tech channel or ping your onboarding lead, early! |

### The autograder

```bash
python3 grader            # grade everything
python3 grader -q 2       # grade only Problem 2
python3 grader -v         # full output for failing tests
python3 grader --list     # problems, points, and files
npm test                  # or run Jest yourself
```

A problem earns its points when **every** test in its file passes. The tests live in
`csm_web/frontend/src/tests/lab/`. Read them: they're the exact spec, and they show how
`csm_web`'s own tests are written. **Don't edit the tests.**

### Where to write code

Each problem's code goes between markers:

```tsx
// BEGIN PROBLEM 3a
throw new Error("Problem 3a not implemented: useCourses");
// END PROBLEM 3a
```

Replace the placeholder (including the `throw`). Helper functions are fine; please don't change
function signatures or the code outside the markers.

---

## Setup

You need **Node 18+** (`node -v`) and **Python 3** (just for the grader). The
[`csm_web` README](https://github.com/csmberkeley/csm_web#installing) recommends a version manager
like `nvm`.

1. **Make your own private copy.** On this repo's GitHub page, click **Use this template → Create
   a new repository**. Make your own account the owner, keep the name, and choose **Private**.
   Then add your onboarding lead under **Settings → Collaborators**.
2. Clone it, branch, and install:

   ```bash
   git clone https://github.com/<your-github-username>/csm-tech-onboarding-lab01.git
   cd csm-tech-onboarding-lab01
   git switch -c lab01/<your-name>     # never work on main
   npm ci
   ```

3. Start the dev server and open <http://localhost:8080>:

   ```bash
   npm start
   ```

   You'll see an error at first. That's expected: the home page needs Problem 3. Webpack
   rebuilds on every save, and the page reloads by itself.

4. Run `python3 grader`. You should get `0/10`.

> **Recommended:** install the [React Developer Tools](https://react.dev/learn/react-developer-tools)
> browser extension. Also try the React Query devtools (the flower button in the bottom corner of
> the page), which show every cached query and its key.

---

## How the app fits together

```
index.tsx              QueryClientProvider + BrowserRouter wrap the whole app
└── App.tsx            <Routes>:  "/"  →  Home     "/courses/:id"  →  CoursePage
    ├── Home.tsx               (done)  useCourses() → <CourseList>
    │   └── CourseList.tsx     (P2)    search box + grid of <CourseCard>
    │       └── CourseCard.tsx (P1)    one course
    └── course/CoursePage.tsx  (P4)    useCourse() + useCourseSections() → <SectionCard>s by day
        └── course/SectionCard.tsx (P6)  one section; coordinators can edit its description

utils/
├── api.tsx            fetchNormalized / fetchWithMethod  (copied unchanged from csm_web)
├── types.tsx          Course, Section, Spacetime, ...    (trimmed from csm_web)
├── datetime.tsx       formatDate, formatSpacetimeInterval
└── queries/
    ├── helpers.tsx    ServerError, PermissionError, handleRetry, handleError (unchanged from csm_web)
    ├── courses.tsx    (P3)  useCourse (done), useCourses, useCourseSections
    └── sections.tsx   (P5)  useSectionUpdateMutation
```

**The mock API** (`mock_api/server.js`) runs inside the dev server:

| Endpoint                          | Returns                                                                    |
| --------------------------------- | -------------------------------------------------------------------------- |
| `GET /api/courses/`               | `Course[]`                                                                 |
| `GET /api/courses/<id>/`          | `Course` (404 if missing)                                                  |
| `GET /api/courses/<id>/sections/` | `{ userIsCoordinator: boolean, sections: { [day]: Section[] } }`           |
| `PATCH /api/sections/<id>/`       | updated `Section`; body `{ description }`. 403 if you aren't a coordinator |

You're a coordinator for **CS61A** and **CS70**. Responses are delayed by 400 ms so you can see your
loading states. Every request is logged in the terminal running `npm start`.

> **Why `/courses` and not `/api/courses/`?** `fetchNormalized("/courses")` in `utils/api.tsx` adds
> the `/api/` prefix and the trailing slash that Django needs. It's worth reading `api.tsx` once.

---

## Part A: Components

> **Before you start**, read these pages of the React docs (about 30 minutes):
> [Your First Component](https://react.dev/learn/your-first-component),
> [Passing Props](https://react.dev/learn/passing-props-to-a-component),
> [Conditional Rendering](https://react.dev/learn/conditional-rendering),
> [Rendering Lists](https://react.dev/learn/rendering-lists), and
> [State: A Component's Memory](https://react.dev/learn/state-a-components-memory).

### Problem 1: CourseCard (1 pt)

**File:** `components/CourseCard.tsx` · **Concepts:** JSX, props, conditional rendering, `<Link>`

Render one course as a card that links to `/courses/<id>`. Inside the link:

- an `<h3>` with the course's `name`
- the text **`Restricted`** (in its own element) **only if** `course.isRestricted`
- a `<p>` with **`Enrollment open`** if `course.enrollmentOpen`, otherwise
  **`Enrollment opens <date>`**, where `<date>` is `formatDate(course.enrollmentStart)`

Use `<Link to=...>` from `react-router-dom`, not `<a href=...>`. A `Link` changes the page without
reloading the whole app.

> **Hints.** `{condition && <span>...</span>}` renders nothing when `condition` is false. Template
> literals work in JSX: ``to={`/courses/${course.id}`}``. The class names in the stub comment
> already have styles.

```bash
python3 grader -q 1
```

### Problem 2: CourseList (2 pts)

**File:** `components/CourseList.tsx` · **Concepts:** `useState`, controlled inputs, derived data,
`key`

**(a)** Keep the search box's text in state. Then compute `shownCourses`: the courses whose `name`
contains the query, **ignoring case and leading/trailing whitespace**, **sorted by name**.

**(b)** Render:

- an `<input type="search">` with `aria-label="Search courses"`. It must be
  [**controlled**](https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable):
  `value` comes from state, and `onChange` updates it.
- if nothing matches, a `<p>` reading **`No courses match "<what they typed>"`**
- otherwise one `<CourseCard>` per course, wrapped in `<div className="course-cards-container">`

> **Watch out: don't mutate props.** `Array.prototype.sort` sorts _in place_. Calling
> `courses.sort(...)` would reorder the parent's array behind its back (React Query's cached data,
> in fact). One of the tests passes a frozen array to catch this. `.filter()` returns a new array,
> so `courses.filter(...).sort(...)` is safe; so is `[...courses].sort(...)`.
>
> **Don't store `shownCourses` in state.** It can always be computed from `courses` and the
> query, so compute it on every render. See
> [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure#avoid-redundant-state).

```bash
python3 grader -q 2
```

> ✅ **Git checkpoint.** `git add -p`, then `git commit -m "Implement CourseCard and CourseList"`.

---

## Part B: Data fetching

> **Before you start**, skim the React Query v4 guides on
> [Queries](https://tanstack.com/query/v4/docs/framework/react/guides/queries) and
> [Query Keys](https://tanstack.com/query/v4/docs/framework/react/guides/query-keys). Then read
> `utils/queries/helpers.tsx`.
>
> In one sentence: `useQuery(key, fetchFn)` calls `fetchFn`, caches the result under `key`, and
> re-renders your component as the request moves from **loading** to **success** or **error**.
> Any component that asks for the same key shares the same cached data.

### Problem 3: Course query hooks (2 pts)

**File:** `utils/queries/courses.tsx` · **Concepts:** `useQuery`, query keys, `enabled`,
csm_web's error conventions

`useCourse(id)` at the top of the file is complete. Read every line of it, then write:

- **(a) `useCourses()`** fetches `"/courses"`, with query key `["courses"]`.
- **(b) `useCourseSections(id)`** fetches `` `/courses/${id}/sections` ``, with query key
  `["courses", id, "sections"]`. It must **not fetch at all** when `id` is `NaN` (for example, the
  URL was `/courses/abc`). Use the `enabled` option.

Follow csm_web's conventions exactly as `useCourse` does: `fetchNormalized`, then
`handlePermissionsError(response.status)` and `throw new ServerError(...)` on failure,
`{ retry: handleRetry }`, and `handleError(queryResult)` before returning.

> **Why the key matters.** Keys are hierarchical. Later, invalidating `["courses", 1]` marks
> `["courses", 1]` _and_ `["courses", 1, "sections"]` as stale, but not `["courses", 2]`. Every
> csm_web hook follows a `[resource, id, sub-resource]` pattern, so pick your keys carefully.

Now open <http://localhost:8080>. Your Problems 1–2 work should be on screen. Try the search box.

```bash
python3 grader -q 3
```

### Problem 4: CoursePage (2 pts)

**File:** `components/course/CoursePage.tsx` · **Concepts:** `useParams`, loading/error states,
rendering nested data

`Home.tsx` is a complete example of this pattern. Set `content` to:

| State                               | Render                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------- |
| **either** query errored            | `<h3>Course not found</h3>`                                                |
| otherwise, **either** still loading | `<LoadingSpinner className="spinner-centered" />`                          |
| loaded, `sections` is `{}`          | the title (below), then `<p className="empty-message">No sections yet</p>` |
| loaded                              | the title, then one group per day (below)                                  |

The **title** is `<h3 className="page-title">{course.name} sections</h3>`. Each **day group** looks
like this, in the order the API returns them:

```tsx
<div key={day} className="section-day-group">
  <h4 className="section-day-title">{day}</h4>
  <div className="section-cards-container">
    {/* one <SectionCard section={...} courseId={...} userIsCoordinator={...} /> per section */}
  </div>
</div>
```

Get the course id from the URL with [`useParams()`](https://reactrouter.com/en/6.30.0/hooks/use-params).
It gives you a **string**, so convert it with `parseInt`.

> **Hint.** `sections` is an object, not an array. `Object.entries(obj)` gives you
> `[key, value]` pairs you can `.map` over.
>
> **Why the `!` in `id!`?** TypeScript types `useParams()` values as `string | undefined`. Here the
> route guarantees `:id` exists, and `!` tells TypeScript "trust me". You'll see this in csm_web.

Click into a course in the browser. CS61C has no sections; `/courses/999` doesn't exist.

```bash
python3 grader -q 4
```

> ✅ **Git checkpoint.** Commit Part B.

---

## Part C: Mutations

> **Before you start**, skim [Mutations](https://tanstack.com/query/v4/docs/framework/react/guides/mutations)
> and [Invalidation from Mutations](https://tanstack.com/query/v4/docs/framework/react/guides/invalidations-from-mutations).
>
> A **query** reads data; a **mutation** changes it. After a mutation succeeds, the cached query
> data is stale, so you **invalidate** the affected keys and React Query refetches them.

### Problem 5: Section update mutation (1 pt)

**File:** `utils/queries/sections.tsx` · **Concepts:** `useMutation`, `fetchWithMethod`,
`invalidateQueries`

Write `useSectionUpdateMutation(sectionId, courseId)`. Its mutation function takes a body like
`{ description: "..." }` and sends it with
`fetchWithMethod(`` `sections/${sectionId}` ``, HTTP_METHODS.PATCH, body)`. On success it should
invalidate **exactly**:

- `["sections", sectionId]`
- `["courses", courseId, "sections"]` (so the course page refetches)

Don't invalidate all of `["courses"]`, since nothing about the course list changed. The tests check
this.

`useCourseSettingsMutation` at the bottom of `courses.tsx` is a real csm_web mutation to copy from.

> **About errors.** In csm_web's `handleError`, a **4xx** becomes a `PermissionError` that your
> component gets to handle (as `mutation.isError`). Anything else becomes a `ServerError`, which is
> retried and then **thrown during render**, crashing the component. That's deliberate: a 5xx
> is a bug, and it should be loud. This is why the mock API uses a 400 for its simulated error.

```bash
python3 grader -q 5
```

### Problem 6: Editing a section's description (2 pts)

**File:** `components/course/SectionCard.tsx` · **Concepts:** state + mutations together, forms,
pending/error UI

The read-only part of the card is done. Add in-place editing:

**(a)** Call your hook from Problem 5. Add state for whether you're editing and for the draft
text, plus three handlers:

- **start editing**: set the draft to the current `section.description`, and open the editor
- **cancel**: close the editor (nothing is saved)
- **save**: call `mutation.mutate({ description: draft.trim() }, { onSuccess: ... })`, and close
  the editor **only once the save succeeds**

**(b)** Render:

| Not editing                                                                                            | Editing                                                                                 |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `<p className="section-card-description">` with the description, or **`No description`** if it's empty | `<textarea aria-label="Section description">`, controlled by the draft                  |
| a **`Edit description`** button, **only if `userIsCoordinator`**                                       | a **`Save`** button: reads **`Saving...`** and is `disabled` while `mutation.isLoading` |
|                                                                                                        | a **`Cancel`** button                                                                   |
|                                                                                                        | if `mutation.isError`: `<p className="error-message">Could not save description.</p>`   |

Suggested button classes: `primary-btn` for Save, `secondary-btn` for the others.

> **Why reset the draft on "start editing"?** Otherwise, cancelling and re-opening shows your
> abandoned edits instead of the saved description. A test checks this.

Try it in the browser on a CS61A section: save something, and watch the request (and the refetch
caused by your invalidation) in the `npm start` terminal and in the React Query devtools. Saving a
description that contains the word `error` makes the mock API fail, so you can see your error
state. CS61B sections shouldn't show the Edit button at all.

```bash
python3 grader -q 6
```

> ✅ **Git checkpoint.** Commit Part C.

---

## Submitting

1. `python3 grader` shows **10/10**, and `npm run typecheck` is clean.
2. Review your own diff the way a reviewer would: `git diff main...HEAD`. Remove stray
   `console.log`s, and make sure you only changed code between the markers.
3. Run `npm run format` (Prettier, with csm_web's config) and commit the result.
4. Push and open a PR into **your own repo's** `main`:
   ```bash
   git push -u origin HEAD
   ```
   In the PR description, write:
   - which problem took longest, and what finally made it click
   - one question you still have about React or React Query
5. Request a review from your onboarding lead. Then move on to
   [Project 1](https://github.com/csmberkeley/csm-tech-onboarding-proj1). Its Phase 3 (waitlist
   hooks and `SectionCard`) is these exact skills, applied to the real codebase.

### Extra (ungraded)

- **Sort restricted courses first** in `CourseList`, the way csm_web's `Home.tsx` does.
- **Write a test** for a case nobody covered, such as "Cancel clears the error message".
- **Optimistic update:** make the new description appear _before_ the server responds. See
  [Optimistic Updates](https://tanstack.com/query/v4/docs/framework/react/guides/optimistic-updates).

---

## Appendix: Map to csm_web

| In this lab                            | In csm_web (`csm_web/frontend/src/…`)                            |
| -------------------------------------- | ---------------------------------------------------------------- |
| `index.tsx`, `components/App.tsx`      | same files; `App.tsx` has many more routes                       |
| `components/Home.tsx`, `CourseCard`    | `components/Home.tsx` (its own `CourseCard`)                     |
| `components/course/CoursePage.tsx`     | `components/course/Course.tsx`                                   |
| `components/course/SectionCard.tsx`    | `components/course/SectionCard.tsx` (enroll/waitlist: Project 1) |
| `utils/api.tsx`, `queries/helpers.tsx` | identical                                                        |
| `utils/queries/courses.tsx`            | `utils/queries/courses.tsx` (same hook names and keys)           |
| `utils/queries/sections.tsx`           | `utils/queries/sections.tsx`                                     |
| `mock_api/`                            | Django: `scheduler/urls.py`, `scheduler/views/`                  |
| `tests/lab/*.test.tsx`                 | `tests/` (same Jest + Testing Library setup)                     |

## Appendix: Troubleshooting

**The page is blank or shows a red error overlay.** Read the error. "Problem N not implemented"
means it's working as intended. Otherwise, check the terminal running `npm start` for TypeScript
or webpack errors.

**`Test file failed to run`** in the grader usually means a TypeScript error. Run
`npm run typecheck` to see it.

**My test passes in isolation but the page shows stale data.** Check your query keys and
invalidation (Problems 3 and 5), and look at the React Query devtools.

**`Cannot find module` / `jest: command not found`.** Run `npm ci` again.

**Port 8080 is in use.** Stop the other process, or run `npm start -- --port 8081`.
