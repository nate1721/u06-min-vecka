import type { Event } from "./types";

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("sv-SE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function eventToElement(
  event: Event,
  index: number,
  saved: boolean,
  onToggle: (id: number) => void,
): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  li.style.setProperty("--i", String(index));

  const body = document.createElement("div");
  body.className = "event__body";

  const title = document.createElement("h3");
  title.className = "event__title";
  title.textContent = event.title;

  const date = document.createElement("p");
  date.textContent = formatDateTime(event.start);

  const place = document.createElement("p");
  place.textContent = event.place;

  const ticket = document.createElement("p");

  switch (event.ticket.kind) {
    case "free":
      ticket.textContent = "Gratis";
      break;
    case "paid":
      ticket.textContent = `${event.ticket.price} kr`;
      break;
    case "sold-out":
      ticket.textContent = "Utsålt";
      break;
  }

  const availability = document.createElement("p");
  availability.textContent =
    event.ticket.kind === "sold-out" ? "Utsålt" : "Platser tillgängliga";
  availability.textContent =
    event.ticket.kind === "sold-out" ? "Utsålt" : "Platser tillgängliga";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = saved ? "Ta bort från min vecka" : "Spara i min vecka";
  button.disabled = !saved && event.ticket.kind === "sold-out";
  button.addEventListener("click", () => onToggle(event.id));

  body.append(title, date, place, ticket, availability, button);
  li.append(body);

  return li;
}

export function renderList(
  listEl: HTMLElement,
  events: Event[],
  savedIds: Set<number>,
  onToggle: (id: number) => void,
  savedOnly = false,
): void {
  if (events.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = savedOnly
      ? "Du har inte sparat några evenemang ännu."
      : "Inget att visa.";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(
    ...events.map((event, index) =>
      eventToElement(
        event,
        index,
        savedOnly || savedIds.has(event.id),
        onToggle,
      ),
    ),
  );
}
