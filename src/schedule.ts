
import type { Event } from "./types";

export type ScheduleResult = {
  events: Event[];
  overlaps: [Event, Event][];
  missingEnd: Event[];
};

export function analyseSchedule(events: Event[]): ScheduleResult {
  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
  );

  const overlaps: [Event, Event][] = [];
  const missingEnd: Event[] = [];

  for (const event of sortedEvents) {
    if (event.end === null) {
      missingEnd.push(event);
    }
  }

  for (let i = 0; i < sortedEvents.length; i++) {
    const current = sortedEvents[i];

    if (current.end === null) continue;

    const currentEnd = new Date(current.end).getTime();

    for (let j = i + 1; j < sortedEvents.length; j++) {
      const next = sortedEvents[j];

      if (new Date(next.start).getTime() >= currentEnd) {
        break;
      }

      overlaps.push([current, next]);
    }
  }

  return { events: sortedEvents, overlaps, missingEnd };
}
