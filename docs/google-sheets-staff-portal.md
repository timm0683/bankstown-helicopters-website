# Google Sheets staff portal

Staff update website tables in Google Sheets. They do not need GitHub
access.

## How it works

Each website table has two tabs:

- `Example Table - Draft`: staff edit this tab.
- `Example Table - Published`: the website reads this tab.

Staff choose **Website > Publish example table** when the draft is ready.
The Apps Script in `google-sheets/Code.gs` validates the draft, asks for
confirmation, copies it to the Published tab and records the publish in
`Publish Log`.

Only the Published tab is published to the web as CSV. The website reads
that CSV URL from `js/site-config.js`. If Google Sheets is unavailable,
the example table falls back to `data/example-table.csv`.

Google may take a few minutes to refresh a published CSV after the
Published tab changes.

## One-time setup

1. Create the spreadsheet in an account owned or controlled by Bankstown
   Helicopters.
2. Create these tabs:
   - `Example Table - Draft`
   - `Example Table - Published`
   - `Publish Log`
3. Put the table headings in row 1 of the Draft tab and the data below
   them. Keep the same headings in the Published tab.
4. Share the spreadsheet only with staff who are allowed to update the
   website. Do not use an “anyone with the link can edit” setting.
5. Protect the Published tab and Publish Log tab so staff publish through
   the Website menu instead of editing live data directly.
6. In the spreadsheet, open **Extensions > Apps Script**, replace the
   default code with `google-sheets/Code.gs`, and save it.
7. Reload the spreadsheet and approve the script permissions when asked.
8. Use **Website > Publish example table** once to copy the draft to the
   Published tab.
9. Open **File > Share > Publish to web**.
10. Publish only `Example Table - Published`, using **Comma-separated
    values (.csv)**. Do not publish the entire spreadsheet.
11. Copy the published CSV URL into `publishedCsvUrl` for `exampleTable`
    in `js/site-config.js`.
12. Test the website in a private browser window and confirm the table
    loads without signing in to Google.

## Staff instructions

1. Open the shared Google Sheet.
2. Edit the relevant Draft tab.
3. Check headings, spelling, prices and dates.
4. Choose **Website > Publish example table**.
5. Confirm the publish prompt.
6. Wait a few minutes, then check the live website.

## Safety rules

- Treat everything in a Published tab as public.
- Never put customer details, passwords, internal notes or other private
  information in a Published tab.
- Do not rename Draft or Published tabs without updating
  `google-sheets/Code.gs`.
- Keep the spreadsheet owned by Bankstown Helicopters, with Tim given
  editor access for website management.
- Remove access promptly when a staff member no longer needs it.

## Adding another table

1. Add Draft and Published tabs for the new table.
2. Add the table to `TABLES` in `google-sheets/Code.gs`.
3. Add the matching named `publishTable` function for the menu.
4. Publish only the new Published tab as CSV.
5. Add its URL and fallback CSV to `js/site-config.js`.
6. Add a table with the matching `data-table-id` to the website.
