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
└── js/
    ├── csv-tables.js
    └── main.js
```

## CSV-driven tables

Tables can be populated directly from CSV files. Add a table like this:

```html
<table data-csv-table data-csv-src="data/example-table.csv">
  <thead></thead>
  <tbody></tbody>
</table>
```

The first row of the CSV becomes the table headings, and each following row
becomes a table row. To add another editable table, create another CSV file
in `data/` and point another table's `data-csv-src` attribute to it.

CSV loading uses `fetch`, so preview the site through a local web server or
GitHub Pages rather than opening `index.html` directly as a `file://` page.
For example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.
