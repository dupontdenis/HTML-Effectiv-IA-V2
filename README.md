# Cycle 14 Triage Board

## Origin and purpose

The starting code for this project comes from [HTML Effectiveness: Editor Triage Board](https://thariqs.github.io/html-effectiveness/18-editor-triage-board.html).

This project is a **proposition of refactoring** for learning. It separates the page structure, styles, data, and JavaScript responsibilities into different files and folders. The goal is to make the code easier to explore and discuss with students, not to change the idea of the original board.

## How the app works

The board is built from data. [data/data.json](./data/data.json) contains the columns, ticket estimates, owner styles, and initial tickets. Each ticket has an identifier, title, tag, estimate, owner, and column key.

When [js/main.mjs](./js/main.mjs) starts, it loads the JSON file and copies the initial tickets into a live `tickets` array. It then calls `render()`.

The `render()` function asks `renderBoard()` in [js/render.mjs](./js/render.mjs) to create the board HTML. The renderer loops over the columns and tickets, creates a card for each ticket in the appropriate column, and calculates the counts and estimates. `render()` places the generated HTML into the page. Whenever an interaction changes the board or its view, the app calls `render()` again to update the display.

The main data flow is:

1. Load initial data from JSON.
2. Keep the current ticket positions in the `tickets` array.
3. Generate the board HTML from the current data and filter state.
4. Insert that HTML into the page.
5. On an interaction, update the relevant state and render again.

## Rendering: loops, `map`, `join`, and template literals

The rendering code uses template literals to make HTML easier to read:

```js
return `<div class="ttitle">${escapeHtml(ticket.title)}</div>`;
```

Expressions inside `${...}` are evaluated and inserted into the string. Dynamic text is passed through `escapeHtml()` from [js/utils.mjs](./js/utils.mjs) before it is inserted into HTML.

The renderer uses `map()` to turn each column or ticket into an HTML string. `join("")` combines those strings without adding a separator:

```js
const cards = columnTickets
  .map((ticket) => cardTemplate(ticket, activeFilter, ownerClasses))
  .join("");
```

In other words, `map()` creates one result for every item, and `join()` combines the results into one string that can be inserted into the page.

## Filtering tickets

Click a ticket's tag to filter by that tag. The click handler stores the selected tag in `activeFilter` and calls `render()`. Clicking the same tag again clears the filter.

The filter changes the **view state**, not the ticket data. Tickets that do not match are still shown, but are dimmed. The filter badge in the toolbar also clears the active filter when clicked.

## Dragging tickets between columns

Drag a ticket card and drop it onto another column:

1. On `dragstart`, the app reads the ticket ID from the card and stores it in `dragId`.
2. While dragging over a column, the app allows the drop and adds a visual highlight.
3. On `drop`, the app finds the ticket in `tickets` and changes its `col` value to the destination column's key.
4. The app calls `render()` so the ticket appears in its new column and the counts and estimates are recalculated.
5. On `dragend`, temporary drag styling is removed.

Unlike filtering, dragging **changes the ticket data in memory**. The change is not saved to a server or file, so reloading the page restores the original arrangement.

## Other controls

- **Reset** copies the initial tickets back into the live array, clears the filter, and renders the initial board again.
- **Copy as markdown** uses `buildMarkdown()` in [js/utils.mjs](./js/utils.mjs) to create a Markdown summary from the current ticket positions, then copies it to the clipboard.

## Project structure

```text
index.html       Page structure and links to the assets
css/style.css    Visual styles and responsive layout
data/data.json   Board configuration and initial ticket data
js/main.mjs      Data loading, interactions, state, and page updates
js/render.mjs    Functions that turn board data into HTML
js/utils.mjs     Shared HTML escaping and Markdown export helpers
```

## Run locally

Because the app loads JSON with `fetch()` and uses JavaScript modules, open it through a local web server rather than directly as a `file://` page. For example, use the VS Code Live Server extension and open `index.html`.
