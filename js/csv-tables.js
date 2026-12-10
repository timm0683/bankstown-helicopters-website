/**
 * Populate HTML tables from CSV files.
 *
 * Usage with a local CSV:
 * <table data-csv-table data-csv-src="data/example-table.csv">
 *   <thead></thead>
 *   <tbody></tbody>
 * </table>
 *
 * Usage with Google Sheets:
 * <table data-csv-table data-table-id="exampleTable">
 *   <thead></thead>
 *   <tbody></tbody>
 * </table>
 *
 * Configure the published Google Sheets CSV URL and a local fallback CSV
 * in js/site-config.js. The first CSV row becomes the table headings.
 * Every following row becomes a table row.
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

  async function fetchCsv(source) {
    const response = await fetch(source, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Could not load ${source}: ${response.status}`);
    }

    const rows = parseCsv(await response.text());
    if (rows.length === 0) {
      throw new Error(`No table data found in ${source}`);
    }
    return rows;
  }

  function tableSources(table) {
    const tableId = table.dataset.tableId;
    const configuredTable =
      window.BANKSTOWN_SITE_CONFIG?.googleSheetsTables?.[tableId];

    return [
      configuredTable?.publishedCsvUrl,
      table.dataset.csvSrc,
      configuredTable?.fallbackCsvUrl,
    ].filter((source, index, sources) => source && sources.indexOf(source) === index);
  }

  async function loadTable(table) {
    const sources = tableSources(table);
    if (sources.length === 0) return;

    let lastError;
    for (const source of sources) {
      try {
        renderTable(table, await fetchCsv(source));
        return;
      } catch (error) {
        lastError = error;
        console.warn(error);
      }
    }

    console.error(lastError);
    const tbody = table.querySelector("tbody") || table.createTBody();
    tbody.replaceChildren();
    const row = tbody.insertRow();
    const cell = row.insertCell();
    cell.textContent = "Table data could not be loaded.";
  }

  document.querySelectorAll("table[data-csv-table]").forEach(loadTable);
})();
