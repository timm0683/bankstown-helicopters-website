/**
 * Bankstown Helicopters website publishing controls.
 *
 * Staff edit a Draft tab, then use Website > Publish example table.
 * Publishing copies the draft values to the Published tab. Only the
 * Published tab is published to the web as CSV for the website.
 *
 * Add another entry to TABLES for each additional website table.
 */
const TABLES = [
  {
    name: 'example table',
    draftSheet: 'Example Table - Draft',
    publishedSheet: 'Example Table - Published',
  },
];

const PUBLISH_LOG_SHEET = 'Publish Log';

function onOpen() {
  const menu = SpreadsheetApp.getUi().createMenu('Website');

  TABLES.forEach((table, index) => {
    menu.addItem(
      `Publish ${table.name}`,
      `publishTable${index}`
    );
  });

  menu.addToUi();
}

// Apps Script menu items need named functions. Add publishTable1,
// publishTable2, and so on if more tables are added above.
function publishTable0() {
  publishTable_(TABLES[0]);
}

function publishTable_(table) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const draft = spreadsheet.getSheetByName(table.draftSheet);
  const published = spreadsheet.getSheetByName(table.publishedSheet);

  if (!draft || !published) {
    throw new Error(
      `Missing sheet. Expected "${table.draftSheet}" and "${table.publishedSheet}".`
    );
  }

  const values = draft.getDataRange().getDisplayValues();
  validateTable_(table, values);

  const ui = SpreadsheetApp.getUi();
  const response = ui.alert(
    `Publish ${table.name}?`,
    'This will replace the live website data with the current draft.',
    ui.ButtonSet.OK_CANCEL
  );

  if (response !== ui.Button.OK) {
    return;
  }

  published.clearContents();
  published
    .getRange(1, 1, values.length, values[0].length)
    .setValues(values);
  published.setFrozenRows(1);

  logPublish_(spreadsheet, table);
  ui.alert(
    'Published',
    'The website data has been updated. Google may take a few minutes to refresh the public CSV.',
    ui.ButtonSet.OK
  );
}

function validateTable_(table, values) {
  if (!values.length || !values[0].some((cell) => String(cell).trim())) {
    throw new Error(`The ${table.name} draft is empty.`);
  }

  const headings = values[0].map((cell) => String(cell).trim());
  if (headings.some((heading) => !heading)) {
    throw new Error(`Every column in the ${table.name} draft needs a heading.`);
  }

  const duplicateHeadings = headings.filter(
    (heading, index) => headings.indexOf(heading) !== index
  );
  if (duplicateHeadings.length) {
    throw new Error(
      `Duplicate headings in the ${table.name} draft: ${duplicateHeadings.join(', ')}`
    );
  }

  if (values.length < 2) {
    throw new Error(`Add at least one data row to the ${table.name} draft.`);
  }
}

function logPublish_(spreadsheet, table) {
  let log = spreadsheet.getSheetByName(PUBLISH_LOG_SHEET);

  if (!log) {
    log = spreadsheet.insertSheet(PUBLISH_LOG_SHEET);
    log.appendRow(['Published at', 'Table', 'Published by']);
    log.setFrozenRows(1);
  }

  log.appendRow([
    new Date(),
    table.name,
    Session.getActiveUser().getEmail() || 'Unknown user',
  ]);
}
