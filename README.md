# On this day in Irish history

One page that shows today's date and the events from Irish history that happened on that day.
Plain HTML, CSS and JavaScript, with no framework and no build step.

## Files

- `index.html`: the page
- `style.css`: the styles (mobile first)
- `app.js`: loads the events and shows the right day
- `theme.js`: dark mode (follows your device setting, and the button at the top switches it)
- `events.json`: the events data

## Running it

Browsers won't let a page load `events.json` when you open `index.html` by double-clicking it,
so start a small local server from this folder instead. On a Mac:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

To see a day other than today, use the "Pick a day" box at the top of the page, or add `?date=MM-DD` to the address, for example
<http://localhost:8000/?date=12-18>.

The "Show me a random event" button under the list picks any event from `events.json`, from any day,
and links to the full list for that day.

## The events data

`events.json` is a list of events. Each one looks like this:

```json
{
  "date": "12-18",
  "year": 1980,
  "title": "First H-Block hunger strike ends",
  "summary": "One line that says what happened.",
  "source": "https://link-to-a-page-that-backs-this-up"
}
```

`date` is the month and day (`MM-DD`) so the event shows every year on that day.
If a day has no events, the page says so and links to the nearest day that has some.

The seed data covers 14 to 21 December. Some "on this day" sites list events under the wrong date,
so check each new event against its source before adding it.
