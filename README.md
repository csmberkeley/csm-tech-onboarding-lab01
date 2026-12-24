# CSM Tech Onboarding · Lab 1: React Warm-up

A short, frontend-only lab for new CSM Tech members, to do **before**
[Project 1](https://github.com/csmberkeley/csm-tech-onboarding-proj1). You'll fill in the skeleton
of a mini [Scheduler](https://github.com/csmberkeley/csm_web) (a searchable course list and an
editable course page) using the same stack and conventions as `csm_web`'s frontend:
React 18, TypeScript, React Router v6, React Query v4, and Jest + React Testing Library.

No Docker, Django or database needed: a small mock API stands in for the backend.

| Part              | You'll learn                                                      | Problems |
| ----------------- | ----------------------------------------------------------------- | -------- |
| A · Components    | JSX, props, state, controlled inputs, lists                       | 1–2      |
| B · Data fetching | React Query `useQuery`, query keys, routing, loading/error states | 3–4      |
| C · Mutations     | `useMutation`, cache invalidation, forms                          | 5–6      |

## 👉 Start here: [the lab spec](onboarding/SPEC.md)

## Quick start

This repo is a **template**: click **Use this template → Create a new repository** (keep it
private), then:

```bash
git clone https://github.com/<your-github-username>/csm-tech-onboarding-lab01.git
cd csm-tech-onboarding-lab01
git switch -c lab01/<your-name>
npm ci
npm start              # http://localhost:8080 (the dev server plus the mock API)
python3 grader         # the autograder (see `python3 grader --help`)
```

Requires Node 18+ and Python 3.

## Layout

```
csm_web/frontend/src/     ← same paths as in csm_web
├── components/           ← React components (Problems 1, 2, 4, 6)
├── utils/queries/        ← React Query hooks (Problems 3, 5)
├── utils/api.tsx         ← fetch wrappers, unchanged from csm_web
└── tests/lab/            ← one Jest test file per problem
mock_api/                 ← in-memory stand-in for the Django API
onboarding/SPEC.md        ← the lab spec
grader                    ← python3 grader
```

## For staff

- Keep solutions out of the public template. Students should make private copies, as in Project 1.
- To add or change a problem: edit `PROBLEMS` in `grader`, add a test file in
  `csm_web/frontend/src/tests/lab/`, and update `onboarding/SPEC.md`.
- `mock_api/data.js` holds the fake data, and `mock_api/server.js` the endpoints.
