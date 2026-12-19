// On this day in Irish history.
// Loads events.json and shows the events for today's date.
// Add ?date=MM-DD to the address to see another day, e.g. index.html?date=12-18

const headingEl = document.getElementById("day-heading");
const eventsEl = document.getElementById("events");

// Turn a "MM-DD" key into a Date. 2024 is a leap year, so 02-29 works too.
function keyToDate(key) {
  const [month, day] = key.split("-").map(Number);
  return new Date(2024, month - 1, day);
}

function dateToKey(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

function formatDay(date) {
  return date.toLocaleDateString("en-IE", { day: "numeric", month: "long" });
}

// Which day to show: ?date=MM-DD if it is valid, otherwise today.
function chosenDay() {
  const param = new URLSearchParams(window.location.search).get("date");
  if (param && /^\d{2}-\d{2}$/.test(param)) {
    const date = keyToDate(param);
    if (dateToKey(date) === param) {
      return { key: param, isToday: param === dateToKey(new Date()) };
    }
  }
  return { key: dateToKey(new Date()), isToday: true };
}

// Days between two MM-DD keys, going round the end of the year
// (so 31 December and 1 January are 1 day apart).
function daysApart(keyA, keyB) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = Math.abs(Math.round((keyToDate(keyA) - keyToDate(keyB)) / msPerDay));
  return Math.min(diff, 366 - diff);
}

// The day with events that is closest to the given day.
// On a tie, the earlier day in the calendar wins.
function nearestDayWithEvents(key, events) {
  const days = [...new Set(events.map((e) => e.date))].sort();
  let best = null;
  for (const day of days) {
    if (best === null || daysApart(key, day) < daysApart(key, best)) {
      best = day;
    }
  }
  return best;
}

function dayLink(key) {
  return `?date=${key}`;
}

function renderEvents(list) {
  const ul = document.createElement("ul");
  ul.className = "event-list";

  for (const event of list) {
    const li = document.createElement("li");
    li.className = "event";

    const year = document.createElement("p");
    year.className = "event-year";
    year.textContent = event.year;

    const title = document.createElement("h2");
    title.textContent = event.title;

    const summary = document.createElement("p");
    summary.textContent = event.summary;

    const source = document.createElement("a");
    source.className = "source";
    source.href = event.source;
    source.textContent = "Source";
    source.rel = "noopener";

    li.append(year, title, summary, source);
    ul.append(li);
  }

  eventsEl.replaceChildren(ul);
}

function renderNoEvents(key, events) {
  const nearest = nearestDayWithEvents(key, events);
  const box = document.createElement("div");
  box.className = "message";

  const text = document.createElement("p");
  text.textContent = "There are no events recorded for this day yet.";
  box.append(text);

  if (nearest) {
    const link = document.createElement("a");
    link.href = dayLink(nearest);
    link.textContent = `See the nearest day with events: ${formatDay(keyToDate(nearest))}`;
    box.append(link);
  }

  eventsEl.replaceChildren(box);
}

function renderBackToToday() {
  const link = document.createElement("a");
  link.className = "back";
  link.href = window.location.pathname;
  link.textContent = "Back to today";
  eventsEl.append(link);
}

// The date picker. The browser's date box needs a full date (YYYY-MM-DD),
// but we only care about the month and day, so we add this year to show it
// and drop the year again when the form is sent.
function setUpDatePicker(key) {
  const form = document.getElementById("date-picker");
  const input = document.getElementById("date-input");

  input.value = `${new Date().getFullYear()}-${key}`;
  // 29 February is not a real date this year: fall back to 2024, a leap year.
  if (input.value === "") input.value = `2024-${key}`;

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // stop the browser sending the form itself
    if (!input.value) return;
    const pickedKey = input.value.slice(5); // "2026-12-18" becomes "12-18"
    window.location.search = `?date=${pickedKey}`; // reuse ?date=MM-DD
  });
// Random event button: picks any event from events.json, from any day,
// and shows it under the button with a link to that whole day.
function setUpRandomButton(events) {
  const button = document.getElementById("random-button");
  const box = document.getElementById("random-event");
  let lastPick = null;

  button.addEventListener("click", () => {
    // Pick a random position in the list. Try again if it is the same
    // event as last time, so each click shows something new.
    let pick;
    do {
      pick = events[Math.floor(Math.random() * events.length)];
    } while (pick === lastPick && events.length > 1);
    lastPick = pick;

    const card = document.createElement("article");
    card.className = "event";

    const when = document.createElement("p");
    when.className = "event-year";
    when.textContent = `${formatDay(keyToDate(pick.date))} ${pick.year}`;

    const title = document.createElement("h2");
    title.textContent = pick.title;

    const summary = document.createElement("p");
    summary.textContent = pick.summary;

    const source = document.createElement("a");
    source.className = "source";
    source.href = pick.source;
    source.textContent = "Source";
    source.rel = "noopener";

    const dayLinkEl = document.createElement("a");
    dayLinkEl.className = "source day-link";
    dayLinkEl.href = dayLink(pick.date);
    dayLinkEl.textContent = "See all events on this day";

    card.append(when, title, summary, source, dayLinkEl);
    box.replaceChildren(card);
  });

  // The button stays hidden until the events have loaded.
  button.hidden = false;
}

async function start() {
  const { key, isToday } = chosenDay();
  setUpDatePicker(key);
  const label = formatDay(keyToDate(key));
  headingEl.textContent = isToday ? `Today, ${label}` : label;
  document.title = `${label}: On this day in Irish history`;

  let events;
  try {
    const response = await fetch("events.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    events = await response.json();
  } catch (error) {
    const box = document.createElement("div");
    box.className = "message";
    box.textContent =
      "The events could not be loaded. If you opened this file directly, " +
      "run a small local server instead: see the README.";
    eventsEl.replaceChildren(box);
    console.error(error);
    return;
  }

  const todays = events
    .filter((e) => e.date === key)
    .sort((a, b) => a.year - b.year);

  if (todays.length > 0) {
    renderEvents(todays);
  } else {
    renderNoEvents(key, events);
  }

  if (!isToday) renderBackToToday();

  setUpRandomButton(events);
}

start();
