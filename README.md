# CancerCenter.ai end-to-end tests

I built this Playwright and TypeScript project to practice testing two digital pathology workflows on [CancerCenter.ai](https://platform.cancercenter.ai). The slide test handles an analysis that may already be running. The report test follows the workflow beyond the browser and checks the contents of a downloaded PDF.

## What the tests verify

| Scenario | Actions | Passing result |
| --- | --- | --- |
| [Slide analysis](tests/t1_run_algorithm_histo.spec.ts) | Search for Histopathology 3, open the viewer and request Gleason Score 6.0 if the entry is missing. | The panel shows the Gleason Score label and a visible `Processing` or `Ready` status. |
| [ICCR report](tests/t2_generate_iccr_document.spec.ts) | Open My Files, select the ICCR template, enter patient details and clinical findings, then generate a PDF. | The download completes and the PDF contains the template title, given name, surname, patient identifier and lab number. |

The slide test assumes one analysis on the slide. It can pass with an existing result or while a new run is still processing. These checks cover application behavior only. They do not assess clinical accuracy.

## How the framework fits together

This is a scenario-based end-to-end framework built with Playwright Test and TypeScript. It uses the Page Object Model (POM), a shared authentication fixture and JSON files for test inputs.

Both tests request the same [`fileList` fixture](fixtures/baseTest.ts). It signs in, verifies the dashboard greeting and returns a page object for the authenticated tab.

```mermaid
flowchart TD
    F[fileList fixture] --> L[LoginPage]
    L --> D[FileListPage]
    D -->|Open slide| V[SlideViewerPage]
    V --> A[AlgorithmSidePanel]
    D -->|My Files| R[ReportGenPage]
    R -->|Download PDF| P[readPdf]
```

### Why I chose this design

- **Playwright** gives me browser actions, retrying assertions and download events in the same runner. In [ReportGenPage](pages/reportGenPage.ts), I start listening for the download before clicking Generate PDF so even a fast download is captured.
- **TypeScript** checks the patient details passed into the form and the object returned by the fixture. I run the compiler separately from the browser tests.
- **Page Object Model** keeps selectors and interactions in [pages/](pages/). I originally stored selectors in a separate repository. Most belonged to a single page, so I moved them into that class as `private readonly` fields. The specs describe the scenario and assert the outcome.
- **JSON test data** keeps slide names and patient inputs in [test-data/](test-data/). Account credentials come from environment variables.
- **PDF parsing** lives in [utils/readPdf.ts](utils/readPdf.ts). The helper extracts text with `pdf-parse`, leaving the report test to decide which values matter.

## Run locally

From the repository root, use Node.js 24 and npm to install the dependencies and Chromium.

```sh
npm ci
npx playwright install chromium
```

You can check the types and discover the tests without signing in.

```sh
npm run typecheck
npm test -- --list
```

For a live run, copy [.env.example](.env.example) to `.env` and fill in the values below. Use a demo account with access to the slide and report template. Keep credentials out of Git and use synthetic patient data.

| Variable | Value |
| --- | --- |
| `TEST_EMAIL` | Demo account email |
| `TEST_PASSWORD` | Demo account password |
| `FIRST_NAME` | First name as displayed in the dashboard greeting |
| `BASE_URL` | Optional. Defaults to `https://platform.cancercenter.ai` |

**Live runs can start an analysis and create a report in the account.** Check the [slide settings](test-data/t1_run_algorithm_histo.json) and [report inputs](test-data/t2_generate_iccr_document.json) before running them.

| Command | Purpose |
| --- | --- |
| `npm test` | Run both workflows in Chromium |
| `npm test -- t1` | Run the slide test |
| `npm test -- t2` | Run the report test |
| `npm test -- t2 --debug` | Step through the report form |
| `npm run report` | Open the last HTML report |

## CI and reporting

[Playwright configuration](playwright.config.ts) uses one worker because the tests share a demo account. Each test gets a fresh browser context. Chromium runs visibly on a local machine and headlessly in CI.

The [GitHub Actions workflow](.github/workflows/playwright.yml) runs on pushes and pull requests targeting `main` or `master`. Configure the required environment variables as repository secrets. The workflow checks types, runs the tests on Windows and uploads the HTML report for 30 days.

Successful runs on `main` also attempt to publish the report to GitHub Pages. The deployment requires GitHub Actions as the Pages source. Review what the report exposes before enabling public access.

Local HTML reports are in `playwright-report/` and JUnit results are in `results/results.xml`. Failed runs retain screenshots, video and traces under `test-results/`. These files can contain account and report details.

## What I would improve next

- Scope each status to its analysis row before testing multiple algorithms on one slide.
- Add a fresh-slide scenario that follows a new analysis from `Processing` to `Ready`.
- Locate repeated ICCR answers by question so reordering the form does not change which answer gets selected.
