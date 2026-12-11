
export type Ticket =
  | { kind: "free" }
  | { kind: "paid"; price: number }
  | { kind: "sold-out" };

export type Event = {
  id: number;
  title: string;
  category: "Musik" | "Mat" | "Sport" | "Kultur";
  start: string;
  end: string | null;
  place: string;
  ticket: Ticket;
};

export type SavedEvent = Event & {
  savedAt: string;
};

export type ParsedEvents = {
  events: Event[];
  skipped: number;
};

export type ParsedSavedEvents = {
  events: SavedEvent[];
  skipped: number;
};

// Pick selects only the properties needed by the rendering layer.
export type EventPreview = Pick<
  Event,
  "id" | "title" | "start" | "place" | "ticket"
>;
