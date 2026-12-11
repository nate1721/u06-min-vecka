
import { fetchJson, urlFor } from "./api";
import { parseList, parseSavedList } from "./parse";
import { renderList } from "./render";
import type { Event, SavedEvent } from "./types";
import "./style.css";
import { analyseSchedule } from "./schedule";

const params = new URLSearchParams(location.search);
const url = urlFor(params.get("source"), params.get("site") ?? "1002");
const latency = Number(params.get("latency") ?? 800);
const STORAGE_KEY = "min-vecka-events";

function find(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);

  if (!found) {
    throw new Error(`Hittar inte ${selector} i index.html`);
  }

  return found;
}

function findButton(selector: string): HTMLButtonElement {
  const found = document.querySelector(selector);

  if (!(found instanceof HTMLButtonElement)) {
    throw new Error(`${selector} är inte en knapp`);
  }

  return found;
}

type SavedEventsReadResult = {
  events: SavedEvent[];
  warning: string | null;
};

function readSavedEvents(): SavedEventsReadResult {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored === null) {
      return {
        events: [],
        warning: null,
      };
    }

    const data: unknown = JSON.parse(stored);
    const parsed = parseSavedList(data);

    return {
      events: parsed.events,
      warning:
        parsed.skipped > 0
          ? `${parsed.skipped} sparade evenemang kunde inte läsas och hoppades över.`
          : null,
    };
  } catch {
    return {
      events: [],
      warning:
        "Dina sparade evenemang kunde inte läsas. Kontrollera webbläsarens lagrade data.",
    };
  }
}

const el = {
  loadButton: findButton("#load-button"),
  loadLabel: find(".load-button__label"),
  status: find("#status"),
  list: find("#list"),
  savedList: find("#saved-list"),
};

const savedEventsResult = readSavedEvents();

const state: {
  events: Event[];
  savedEvents: SavedEvent[];
  skipped: number;
  savedDataWarning: string | null;
} = {
  events: [],
  savedEvents: savedEventsResult.events,
  skipped: 0,
  savedDataWarning: savedEventsResult.warning,
};

function saveToStorage(events: SavedEvent[]): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      events,
    }),
  );
}

function toggleSavedEvent(id: number): void {
  const alreadySaved = state.savedEvents.some(
    (event) => event.id === id,
  );

  let nextSavedEvents: SavedEvent[];

  if (alreadySaved) {
    nextSavedEvents = state.savedEvents.filter(
      (event) => event.id !== id,
    );
  } else {
    const event = state.events.find((item) => item.id === id);

    if (!event || event.ticket.kind === "sold-out") {
      return;
    }

    nextSavedEvents = [
      ...state.savedEvents,
      {
        ...event,
        savedAt: new Date().toISOString(),
      },
    ];
  }

  try {
    saveToStorage(nextSavedEvents);
    state.savedEvents = nextSavedEvents;
    state.savedDataWarning = null;
    render();
  } catch {
    el.status.textContent =
      "Kunde inte spara din vecka i webbläsaren. Dina ändringar sparades inte.";
  }
}

function render(): void {
  const savedIds = new Set(
    state.savedEvents.map((event) => event.id),
  );

  renderList(
    el.list,
    state.events,
    savedIds,
    toggleSavedEvent,
  );

  renderList(
    el.savedList,
    state.savedEvents,
    savedIds,
    toggleSavedEvent,
    true,
  );

  const schedule = analyseSchedule(state.savedEvents);
  const warnings: string[] = [];

  for (const [first, second] of schedule.overlaps) {
    warnings.push(
      `${first.title} överlappar med ${second.title}.`,
    );
  }

  for (const event of schedule.missingEnd) {
    warnings.push(
      `${event.title}: sluttid saknas, krock kan inte kontrolleras.`,
    );
  }

  const warningElement = document.querySelector("#schedule-warnings");

  if (warningElement) {
    warningElement.textContent = warnings.join(" ");
  }

  const skipped =
    state.skipped > 0
      ? ` ${state.skipped} evenemang gick inte att använda.`
      : "";

  const savedWarning = state.savedDataWarning
    ? ` ${state.savedDataWarning}`
    : "";

  el.status.textContent =
    `Visar ${state.events.length} evenemang. ` +
    `${state.savedEvents.length} sparade i din vecka.` +
    skipped +
    savedWarning;
}

type ButtonState = "idle" | "loading" | "success" | "error";

const BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Ladda data",
  loading: "Laddar…",
  success: "Klart!",
  error: "Försök igen",
};

let resetTimer: number | undefined;

function setButtonState(buttonState: ButtonState): void {
  el.loadButton.dataset.state = buttonState;
  el.loadLabel.textContent = BUTTON_LABEL[buttonState];
  el.loadButton.disabled = buttonState === "loading";

  window.clearTimeout(resetTimer);

  if (buttonState === "success") {
    resetTimer = window.setTimeout(
      () => setButtonState("idle"),
      1500,
    );
  }
}

async function load(): Promise<void> {
  setButtonState("loading");

  try {
    const data = await fetchJson(url, latency);
    const parsed = parseList(data);

    state.events = parsed.events;
    state.skipped = parsed.skipped;

    render();
    setButtonState("success");
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    setButtonState("error");
    el.status.textContent =
      `Kunde inte ladda data (${message}).`;
  }
}

el.loadButton.addEventListener("click", () => void load());

// Display saved events immediately, before loading the catalogue.
render();
