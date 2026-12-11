
import type {
  Event,
  ParsedEvents,
  ParsedSavedEvents,
  SavedEvent,
  Ticket,
} from "./types";

function isCategory(value: unknown): value is Event["category"] {
  return (
    value === "Musik" ||
    value === "Mat" ||
    value === "Sport" ||
    value === "Kultur"
  );
}

function isValidDateString(value: string): boolean {
  return Number.isFinite(Date.parse(value));
}

function isTicket(value: unknown): value is Ticket {
  if (
    typeof value !== "object" ||
    value === null ||
    !("kind" in value)
  ) {
    return false;
  }

  switch (value.kind) {
    case "free":
    case "sold-out":
      return true;

    case "paid":
      return (
        "price" in value &&
        typeof value.price === "number" &&
        Number.isFinite(value.price) &&
        value.price > 0
      );

    default:
      return false;
  }
}

function assertNever(value: never): never {
  throw new Error(`Oväntat värde: ${String(value)}`);
}

function parseTicket(price: number, soldOut: boolean): Ticket {
  const kind = soldOut
    ? "sold-out"
    : price === 0
      ? "free"
      : "paid";

  switch (kind) {
    case "free":
      return { kind: "free" };

    case "paid":
      return { kind: "paid", price };

    case "sold-out":
      return { kind: "sold-out" };

    default:
      return assertNever(kind);
  }
}

function parseEvent(raw: unknown): Event | null {
  if (typeof raw !== "object" || raw === null) return null;

  if (!("id" in raw) || typeof raw.id !== "number" || !Number.isFinite(raw.id)) {
    return null;
  }

  if (!("title" in raw) || typeof raw.title !== "string") {
    return null;
  }

  if (!("category" in raw) || !isCategory(raw.category)) {
    return null;
  }

  if (
    !("start" in raw) ||
    typeof raw.start !== "string" ||
    !isValidDateString(raw.start)
  ) {
    return null;
  }

  if (
    !("end" in raw) ||
    (typeof raw.end !== "string" && raw.end !== null) ||
    (typeof raw.end === "string" && !isValidDateString(raw.end))
  ) {
    return null;
  }

  if (!("place" in raw) || typeof raw.place !== "string") {
    return null;
  }

  if (
    !("price" in raw) ||
    typeof raw.price !== "number" ||
    !Number.isFinite(raw.price) ||
    raw.price < 0
  ) {
    return null;
  }

  if (!("soldOut" in raw) || typeof raw.soldOut !== "boolean") {
    return null;
  }

  return {
    id: raw.id,
    title: raw.title,
    category: raw.category,
    start: raw.start,
    end: raw.end,
    place: raw.place,
    ticket: parseTicket(raw.price, raw.soldOut),
  };
}

function parseSavedEvent(raw: unknown): SavedEvent | null {
  if (typeof raw !== "object" || raw === null) return null;

  if (!("id" in raw) || typeof raw.id !== "number" || !Number.isFinite(raw.id)) {
    return null;
  }

  if (!("title" in raw) || typeof raw.title !== "string") {
    return null;
  }

  if (!("category" in raw) || !isCategory(raw.category)) {
    return null;
  }

  if (
    !("start" in raw) ||
    typeof raw.start !== "string" ||
    !isValidDateString(raw.start)
  ) {
    return null;
  }

  if (
    !("end" in raw) ||
    (typeof raw.end !== "string" && raw.end !== null) ||
    (typeof raw.end === "string" && !isValidDateString(raw.end))
  ) {
    return null;
  }

  if (!("place" in raw) || typeof raw.place !== "string") {
    return null;
  }

  if (!("ticket" in raw) || !isTicket(raw.ticket)) {
    return null;
  }

  if (
    !("savedAt" in raw) ||
    typeof raw.savedAt !== "string" ||
    !isValidDateString(raw.savedAt)
  ) {
    return null;
  }

  return {
    id: raw.id,
    title: raw.title,
    category: raw.category,
    start: raw.start,
    end: raw.end,
    place: raw.place,
    ticket: raw.ticket,
    savedAt: raw.savedAt,
  };
}

// One generic function validates arrays of different item types.
function parseArray<T>(
  value: unknown,
  parser: (item: unknown) => T | null,
): { items: T[]; skipped: number } {
  if (!Array.isArray(value)) {
    throw new Error("Datan är inte en lista.");
  }

  const items: T[] = [];
  let skipped = 0;

  for (const item of value) {
    const parsed = parser(item);

    if (parsed === null) {
      skipped++;
    } else {
      items.push(parsed);
    }
  }

  return { items, skipped };
}

export function parseList(data: unknown): ParsedEvents {
  if (
    typeof data !== "object" ||
    data === null ||
    !("events" in data)
  ) {
    throw new Error("Datan innehåller ingen lista med evenemang.");
  }

  const result = parseArray(data.events, parseEvent);

  return {
    events: result.items,
    skipped: result.skipped,
  };
}

export function parseSavedList(data: unknown): ParsedSavedEvents {
  if (
    typeof data !== "object" ||
    data === null ||
    !("events" in data)
  ) {
    throw new Error("Sparade data saknas eller har fel format.");
  }

  const result = parseArray(data.events, parseSavedEvent);

  return {
    events: result.items,
    skipped: result.skipped,
  };
}
