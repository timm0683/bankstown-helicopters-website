/**
 * Website data configuration.
 *
 * After the Google Sheet is created and its Published tab is published to
 * the web as CSV, paste that CSV URL below. Until then, the example table
 * uses the local fallback CSV in data/example-table.csv.
 *
 * Only put public website data in the Published tab. The URL will be
 * visible in the website code.
 */
window.BANKSTOWN_SITE_CONFIG = {
  googleSheetsTables: {
    exampleTable: {
      publishedCsvUrl:
        "https://docs.google.com/spreadsheets/d/e/2PACX-1vRz_2IItn9OoRzT7jH_8Fqi93hMB0o9j0YP_6SWcYC4YSTRikN9U7kM87q0v1AzXlq8-XV4xPAehnoK/pub?gid=445560080&single=true&output=csv",
      fallbackCsvUrl: "data/example-table.csv",
    },
  },
};
