/**
 * Shared helpers for the lab tests.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

import { Course, Section } from "../utils/types";

/** Build a fake fetch Response. */
export const fakeResponse = (status: number, body: unknown = {}) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

/** A fresh query client (and wrapper) per test, so cached data doesn't leak between tests. */
export const makeQueryWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    // keep failed-query noise out of the test output
    logger: { log: () => {}, warn: () => {}, error: () => {} }
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
};

export const makeCourse = (overrides: Partial<Course> = {}): Course => ({
  id: 1,
  name: "CS61A",
  enrollmentStart: "2026-08-20T09:00:00-07:00",
  enrollmentOpen: true,
  userCanEnroll: true,
  isRestricted: false,
  wordOfTheDayLimit: null,
  ...overrides
});

export const makeSection = (overrides: Partial<Section> = {}): Section => ({
  id: 10,
  spacetimes: [{ id: 30, dayOfWeek: 1, startTime: "10:00:00", duration: 3600, location: "Soda 380" }],
  mentor: { id: 40, name: "Oski Bear", email: "", section: 10 },
  capacity: 6,
  numStudentsEnrolled: 4,
  description: "Bring snacks",
  course: "CS61A",
  courseRestricted: false,
  waitlistCapacity: 3,
  numStudentsWaitlisted: 0,
  ...overrides
});
