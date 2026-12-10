/**
 * Populate HTML tables from CSV files.
 *
 * Usage:
 * <table data-csv-table data-csv-src="data/example-table.csv">
 *   <thead></thead>
 *   <tbody></tbody>
 * </table>
 *
 * The first CSV row becomes the table headings. Every following row becomes
 * a table row. Add another table and CSV file whenever another editable
 * table is needed.
 */
(function () {
  "use strict";

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let index = 0; index < text.length; index += 1) {
      const character = text[index];
      const nextCharacter = text[index + 1];

      if (character === '"') {
        if (inQuotes && nextCharacter === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (character === "," && !inQuotes) {
        row.push(field);
        field = "";
      } else if ((character === "\n" || character === "\r") && !inQuotes) {
        if (character === "\r" && nextCharacter === "\n") {
          index += 1;
        }
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += character;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    return rows.filter((csvRow) => csvRow.some((cell) => cell.trim() !== ""));
  }

  function renderTable(table, rows) {
    const thead = table.querySelector("thead") || table.createTHead();
    const tbody = table.querySelector("tbody") || table.createTBody();
    thead.replaceChildren();
    tbody.replaceChildren();

    if (rows.length === 0) {
      const row = tbody.insertRow();
      const cell = row.insertCell();
      cell.textContent = "No table data available.";
      return;
    }

    const [headings, ...bodyRows] = rows;
    const headingRow = thead.insertRow();

    headings.forEach((heading) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = heading.trim();
      headingRow.appendChild(cell);
    });

    bodyRows.forEach((values) => {
      const row = tbody.insertRow();
      headings.forEach((_, columnIndex) => {
        const cell = row.insertCell();
        cell.textContent = (values[columnIndex] || "").trim();
      });
    });
  }

  async function loadTable(table) {
    const source = table.dataset.csvSrc;
    if (!source) return;

    try {
      const response = await fetch(source, { cache: "no-cache" });
      if (!response.ok) {
        throw new Error(`Could not load ${source}: ${response.status}`);
      }

      renderTable(table, parseCsv(await response.text()));
    } catch (error) {
      console.error(error);
      const tbody = table.querySelector("tbody") || table.createTBody();
      tbody.replaceChildren();
      const row = tbody.insertRow();
      const cell = row.insertCell();
      cell.textContent = "Table data could not be loaded.";
    }
  }

  document
    .querySelectorAll("table[data-csv-table][data-csv-src]")
    .forEach(loadTable);
})();
