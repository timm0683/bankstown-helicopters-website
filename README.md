# Bankstown Helicopters website

Static website built with HTML, CSS and JavaScript.

## Project structure

```text
.
├── index.html
├── assets/
│   └── images/
├── css/
│   └── styles.css
├── data/
│   └── example-table.csv
├── docs/
│   └── google-sheets-staff-portal.md
├── google-sheets/
│   └── Code.gs
└── js/
    ├── csv-tables.js
    ├── main.js
    └── site-config.js
```

## Google Sheets staff portal

Staff update website tables in Google Sheets without using GitHub. They
edit a Draft tab, then choose **Website > Publish example table**. The
Apps Script copies the draft to a Published tab, and the website reads
that tab's published CSV URL from `js/site-config.js`.

See `docs/google-sheets-staff-portal.md` for setup and staff instructions.
The Apps Script code is in `google-sheets/Code.gs`.

Until the Google Sheet is connected, the example table uses
`data/example-table.csv` as fallback data.

## CSV-driven tables

Tables can also be populated directly from local CSV files:

```html
<table data-csv-table data-csv-src="data/example-table.csv">
  <thead></thead>
  <tbody></tbody>
</table>
```

The first row of the CSV becomes the table headings, and each following row
becomes a table row.

CSV loading uses `fetch`, so preview the site through a local web server or
GitHub Pages rather than opening `index.html` directly as a `file://` page.
For example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.
