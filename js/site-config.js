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
      publishedCsvUrl: "",
      fallbackCsvUrl: "data/example-table.csv",
    },
  },
};
