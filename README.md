# Menu-Bubble-Pearls

A 3-step image selection flow.

## Current behavior

- Index now has 2 options only: Option 1 -> `page3.html` and Option 2 -> `page2.html`.
- `page2.html` and `page3.html` are counter pages (no images) with 3 options in one vertical column.
  1. Use + / - to set natural-number counts (never below 0),
  2. press **Add**,
  and the count data is stored in a pending list (not sent yet).
- Each pending item gets a unique `clientRequestId` so each selection can be identified and deduplicated in Apps Script.
- The right panel shows the added count summary to send (it does not display cycle or IDs) and includes an alphabetic page identifier (`B` for page2, `C` for page3).
- Each pending option has a **Delete** button; this button turns red on hover.
- Only counted options with value `>= 1` are added to pending data (zero-count options are excluded).
- **Repeat the cycle** sends all pending selections to Apps Script (with `batchId` + item ids), but for counter data it includes only options whose count is `>= 1`; it sends pending selections in parallel, then sends `repeat_cycle`, increments cycle id, clears pending items, resets the right panel, and returns to `index.html`.
- **Go to index** returns to `index.html` without sending pending items.
- **Back** returns to the previous page in the flow (`page3 -> index`, `page2 -> index`, `index -> index`).
- **Reset cycles** button (bottom-left, on `index.html` only) sets the cycle counter back to `0` without sending data.

## Google Sheets logging

This app sends `text/plain` with JSON body to avoid Apps Script CORS preflight issues.
Payload includes:
- `source: "menu-bubble-pearls"`
- `event`, `cycle`, and selection fields.
- `timestamp` as the single date field.
- `clientRequestId` per selection, plus `requestId` and `timestamp` for each sent record/group.
- `orderDate` (`MM/DD/YYYY`, US format) for sheet-only order date without time.

## Apps Script merge file

Use `apps-script-merge-example.js` in your Apps Script project to:
- route only `source === 'menu-bubble-pearls'` to the menu sheet,
- store selection and repeat metadata (`batchId`, `requestId`, `clientRequestId`, counts) plus `orderDate`,
- optionally use `MENU_BUBBLE_SHEET_NAME` or second-tab fallback.
- map each option count number to a letter (`1->A`, `2->B`, ..., `27->AA`) using `numberToLetter_`, and store both number and letter in separate columns.

### Cell-to-cell letter mapping in Google Sheets

If you want this logic directly in a sheet cell, use the custom Apps Script function from `apps-script-merge-example.js`:

- In a cell write: `=LETTER_FROM_CELL(A2)`
- If `A2` is `1` returns `A`, if `2` returns `B`, ..., if `27` returns `AA`.
- If the value is empty, 0, or non-numeric, it returns empty text.
