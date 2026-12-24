/**
 * Date/time helpers, copied from csm_web's `utils/datetime.tsx` (only the parts this lab uses).
 * csm_web uses Luxon (https://moment.github.io/luxon/) for all date handling.
 */
import { DateTime, Duration, IANAZone, Interval, WeekdayNumbers } from "luxon";
import { Spacetime } from "./types";

export const DEFAULT_TIMEZONE = IANAZone.create("America/Los_Angeles");

/**
 * Format an ISO datetime string as a short date, like "8/20/2026".
 */
export function formatDate(isoString: string): string {
  return DateTime.fromISO(isoString, { zone: DEFAULT_TIMEZONE }).toLocaleString(DateTime.DATE_SHORT);
}

/**
 * Create an interval from the day, time, and duration.
 * The date itself is meaningless; only the weekday and time matter.
 */
export function intervalFromDayAndTime(day: number, time: string, duration: number): Interval {
  const startDateTime = DateTime.fromISO(time, { zone: DEFAULT_TIMEZONE }).set({ weekday: day as WeekdayNumbers });
  const endDateTime = startDateTime.plus(Duration.fromObject({ seconds: duration }));
  return Interval.fromDateTimes(startDateTime, endDateTime);
}

/**
 * Format a spacetime for display, like "Monday 10:00 – 11:00 AM PDT".
 */
export function formatSpacetimeInterval(spacetime: Spacetime): string {
  const interval = intervalFromDayAndTime(spacetime.dayOfWeek, spacetime.startTime, spacetime.duration);
  return interval.toLocaleString({ weekday: "long", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
}
