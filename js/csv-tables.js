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

  const phaseDetails = {
    BK01: {
      subjects: [
        ["AVIF0023", "Apply aircraft safety procedures"],
        ["AVIE006", "Manage aircraft radio communication"],
        ["AVIT0037", "Operate at a controlled aerodrome"],
        ["AVIY0089", "Operate helicopter solo in the circuit area"],
      ],
    },
  };


  const displayLabels = {
    "Commencement Date": "Start date",
    "Census Day": "Census day",
    "Expected Completion Date": "Completion date",
    "Tuition fee": "Tuition fee",
    "VSL deffered amount": "VSL deferred amount",
    "VSL deferred amount": "VSL deferred amount",
    "Loan Fee": "VSL Loan Fee",
    "Total VSL debt": "Total VSL debt",
    "Gap Fee": "Gap fee",
  };

  const headingTooltips = {
    "Census Day":
      "the last day students can submit their eCAF to apply for VSL for that Unit of Study, or the last day students can withdraw their enrolment without incurring a debt for that Unit of Study.",
    "Gap Fee":
      "any out-of-pocket tuition fees payable by the student that will not be covered by a VSL.",
    "Loan Fee":
      "A loan fee of 20% applies to VSL for all courses other than state or territory subsidised courses. The loan fee will not contribute to your HELP balance but will be included in your VETSL debt.",
  };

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
    const selectedRows = table.dataset.row
      ? bodyRows.filter((values) => (values[0] || "").trim() === table.dataset.row)
      : bodyRows;

    if (table.dataset.tableLayout === "labels") {
      headings.forEach((heading, columnIndex) => {
        const row = tbody.insertRow();
        const label = document.createElement("th");
        label.scope = "row";
        label.textContent = heading.trim();
        row.appendChild(label);

        selectedRows.forEach((values) => {
          const cell = row.insertCell();
          cell.textContent = (values[columnIndex] || "").trim();
        });
      });
      return;
    }

    const headingRow = thead.insertRow();
    headings.forEach((heading) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = heading.trim();
      headingRow.appendChild(cell);
    });

    selectedRows.forEach((values) => {
      const row = tbody.insertRow();
      headings.forEach((_, columnIndex) => {
        const cell = row.insertCell();
        cell.textContent = (values[columnIndex] || "").trim();
      });
    });
  }

  function element(tagName, className, text) {
    const node = document.createElement(tagName);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  let selectedAircraft = "R22";
  let selectedPhaseCode = null;
  let latestCardRows = null;
  let latestCardContainer = null;

  function renderCards(container, rows) {
    latestCardContainer = container;
    latestCardRows = rows;
    const [headings, ...allBodyRows] = rows;
    const aircraftIndex = headings.findIndex(
      (heading) => heading.trim().toLowerCase() === "aircraft",
    );
    const bodyRows = allBodyRows.filter((values) => {
      const aircraft =
        aircraftIndex >= 0 ? (values[aircraftIndex] || "").trim() : "R22";
      return aircraft.toLowerCase() === selectedAircraft.toLowerCase();
    });
    const tuitionIndex = headings.findIndex(
      (heading) => heading.trim().toLowerCase() === "tuition fee",
    );
    const gapFeeIndex = headings.findIndex(
      (heading) => heading.trim().toLowerCase() === "gap fee",
    );
    const parseMoney = (value) =>
      Number.parseFloat(String(value || "").replace(/[^0-9.-]/g, "")) || 0;
    const formatMoney = (value) =>
      new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD",
      }).format(value);
    const totalTuition = bodyRows.reduce(
      (total, values) => total + parseMoney(values[tuitionIndex]),
      0,
    );
    const totalGapFees = bodyRows.reduce(
      (total, values) => total + parseMoney(values[gapFeeIndex]),
      0,
    );
    const totalPackageCost = document.querySelector("#total-package-cost");
    const outOfPocketExpenses = document.querySelector(
      "#out-of-pocket-expenses",
    );
    if (totalPackageCost) {
      totalPackageCost.textContent =
        bodyRows.length > 0 ? formatMoney(totalTuition) : "—";
    }
    if (outOfPocketExpenses) {
      outOfPocketExpenses.textContent =
        bodyRows.length > 0 ? formatMoney(totalGapFees) : "—";
    }

    container.replaceChildren();

    if (bodyRows.length === 0) {
      container.append(
        element(
          "p",
          "phase-loading",
          `No ${selectedAircraft} phase prices are available yet.`,
        ),
      );
      return;
    }

    bodyRows.forEach((values, index) => {
      const record = Object.fromEntries(
        headings.map((heading, columnIndex) => [
          heading.trim(),
          (values[columnIndex] || "").trim(),
        ]),
      );
      const normalizedRecord = Object.fromEntries(
        Object.entries(record).map(([heading, value]) => [
          heading.toLowerCase(),
          value,
        ]),
      );
      const code = normalizedRecord["unit study code"] || normalizedRecord["unit of study code"] || `Phase ${index + 1}`;
      const title = normalizedRecord["unit of study name"] || `Phase ${index + 1}`;
      const details = phaseDetails[code] || (index === 0 ? phaseDetails.BK01 : {});
      const card = element("article", "phase-card");
      const panelId = `phase-panel-${code.toLowerCase()}`;
      const buttonId = `phase-button-${code.toLowerCase()}`;

      const isOpen = selectedPhaseCode
        ? code === selectedPhaseCode
        : index === 0;
      if (isOpen) card.classList.add("is-open");

      const button = element("button", "phase-card__toggle");
      button.type = "button";
      button.id = buttonId;
      button.setAttribute("aria-expanded", isOpen ? "true" : "false");
      button.setAttribute("aria-controls", panelId);
      const number = element(
        "span",
        "phase-card__number",
        String(index + 1).padStart(2, "0"),
      );
      number.append(
        element(
          "span",
          "phase-card__number-suffix",
          ":  VET TUITION FEE SCHEDULE",
        ),
      );
      button.append(number, element("span", "phase-card__title", title));

      const panel = element("div", "phase-card__panel");
      panel.id = panelId;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", buttonId);

      const intro = element("div", "phase-card__intro");
      if (normalizedRecord["unit study code"] || normalizedRecord["unit of study code"]) {
        intro.append(element("p", "phase-card__code", `Unit study code: ${code}`));
      }

      if (details.subjects?.length) {
        const list = element("ul", "phase-card__subjects");
        details.subjects.forEach(([subjectCode, subjectName]) => {
          list.append(element("li", "", `${subjectCode}: ${subjectName}`));
        });
        intro.append(list);
      }

      const table = element("table", "phase-card__table");
      const tbody = document.createElement("tbody");
      Object.entries(displayLabels).forEach(([csvLabel, label]) => {
        if (!(csvLabel in record)) return;
        const row = tbody.insertRow();
        const heading = document.createElement("th");
        heading.scope = "row";
        heading.append(document.createTextNode(label));
        if (headingTooltips[csvLabel]) {
          const tooltipButton = element("button", "heading-tooltip__button", "?");
          tooltipButton.type = "button";
          tooltipButton.setAttribute("aria-label", `More information about ${label}`);
          tooltipButton.setAttribute("aria-expanded", "false");
          const tooltip = element(
            "span",
            "heading-tooltip__content",
            headingTooltips[csvLabel],
          );
          tooltip.setAttribute("role", "tooltip");
          tooltip.hidden = true;
          heading.append(" ", tooltipButton, tooltip);
        }
        row.appendChild(heading);
        row.insertCell().textContent = record[csvLabel];
      });
      table.append(tbody);
      panel.append(intro, table);

      button.addEventListener("click", () => {
        selectedPhaseCode = code;
        container.querySelectorAll(".phase-card").forEach((otherCard) => {
          const isSelected = otherCard === card;
          otherCard.classList.toggle("is-open", isSelected);
          otherCard
            .querySelector(".phase-card__toggle")
            .setAttribute("aria-expanded", isSelected ? "true" : "false");
        });
      });

      card.append(button, panel);
      container.append(card);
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

  async function loadCsv(elementNode, render) {
    const sources = tableSources(elementNode);
    if (sources.length === 0) return;

    let lastError;
    for (const source of sources) {
      try {
        render(elementNode, await fetchCsv(source));
        return;
      } catch (error) {
        lastError = error;
        console.warn(error);
      }
    }

    console.error(lastError);
    if (elementNode.matches("table")) {
      const tbody = elementNode.querySelector("tbody") || elementNode.createTBody();
      tbody.replaceChildren();
      const row = tbody.insertRow();
      row.insertCell().textContent = "Table data could not be loaded.";
    } else {
      elementNode.replaceChildren(
        element("p", "phase-loading", "Course phase data could not be loaded."),
      );
    }
  }

  document.addEventListener("click", (event) => {
    const tooltipButton = event.target.closest(".heading-tooltip__button");
    document.querySelectorAll(".heading-tooltip__button").forEach((button) => {
      const tooltip = button.parentElement.querySelector(
        ".heading-tooltip__content",
      );
      const shouldShow =
        button === tooltipButton && button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", shouldShow ? "true" : "false");
      if (tooltip) tooltip.hidden = !shouldShow;
    });
  });

  const aircraftDescriptions = {
    R22: "Train in the Robinson R22, a light two-seat helicopter that helps you build precise handling and strong core flying skills.",
    "R22 + R44":
      "Split your training between the R22 and R44, building core handling skills while gaining experience in a larger four-seat helicopter.",
    R44: "Train in the Robinson R44, a larger four-seat helicopter with more cabin space and a different feel in the air.",
  };

  document.querySelectorAll("[data-aircraft-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const previousAircraft = selectedAircraft;
      selectedAircraft = button.dataset.aircraftFilter;

      if (previousAircraft !== selectedAircraft) {
        document
          .querySelectorAll("[data-aircraft-slide]")
          .forEach((slide) => {
            if (slide.dataset.aircraftSlide === previousAircraft) {
              slide.classList.remove("is-active");
              slide.classList.add("is-leaving");
              window.setTimeout(() => slide.classList.remove("is-leaving"), 650);
            } else if (slide.dataset.aircraftSlide === selectedAircraft) {
              slide.classList.remove("is-leaving");
              slide.classList.add("is-active");
            }
          });
      }
      document.querySelectorAll("[data-aircraft-filter]").forEach((otherButton) => {
        otherButton.setAttribute(
          "aria-pressed",
          otherButton === button ? "true" : "false",
        );
      });

      const optionHeadings = {
        R22: "Budget",
        "R22 + R44": "Best Value",
        R44: "Premium",
      };
      const optionHeading = document.querySelector("#aircraft-option-heading");
      if (optionHeading) {
        optionHeading.textContent = optionHeadings[selectedAircraft] || "";
      }

      const description = document.querySelector("#aircraft-description");
      if (description) {
        description.textContent = aircraftDescriptions[selectedAircraft] || "";
      }

      if (latestCardContainer && latestCardRows) {
        renderCards(latestCardContainer, latestCardRows);
      }
    });
  });

  document
    .querySelectorAll("table[data-csv-table]")
    .forEach((table) => loadCsv(table, renderTable));
  document
    .querySelectorAll("[data-csv-cards]")
    .forEach((container) => loadCsv(container, renderCards));
})();
