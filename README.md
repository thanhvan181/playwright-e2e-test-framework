# Playwright E-commerce Test Framework

End-to-end test automation for an e-commerce site ([automationexercise.com](https://automationexercise.com)), covering **API, UI, end-to-end and visual regression** testing in one TypeScript framework, with a sharded CI pipeline and Allure reporting.

![Playwright](https://img.shields.io/badge/Playwright-1.66-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)
![Allure](https://img.shields.io/badge/Report-Allure-FF6F00)

## Highlights

- **Four test layers, one codebase.** API tests run in seconds without a browser; UI tests use the Page Object Model; E2E journeys are _hybrid_ (preconditions through the API, the critical path through the UI); visual tests compare screenshots against Linux baselines.
- **Isolated, parallel-safe test data.** Every test that needs a user gets a fresh one from a Faker factory, created through the API and deleted afterwards, so tests never share state and can run fully in parallel.
- **Log in once, reuse everywhere.** A setup project signs in a user once and saves the session (`storageState`); a teardown project deletes it.
- **Stability by design.** Ad and analytics networks are blocked, the cookie-consent banner is dismissed automatically, there are no hard waits (`waitForTimeout` is a lint error), and only web-first assertions are used.
- **Strict quality gate.** TypeScript strict mode, ESLint with type-aware rules (a forgotten `await` fails the lint step) and Playwright lint rules, plus Prettier, all run before any test in CI.
- **CI built to scale.** GitHub Actions runs tests in the official Playwright Docker image, shards UI tests, runs Chromium, Firefox and WebKit nightly, and merges every shard into a single HTML report and a single Allure report.

## Tech stack

| Area         | Tools                                                          |
| ------------ | -------------------------------------------------------------- |
| Test runner  | Playwright Test 1.66                                           |
| Language     | TypeScript (strict)                                            |
| Test data    | @faker-js/faker                                                |
| Config       | dotenv, per-environment files, validated at startup            |
| Reporting    | Playwright HTML, Allure 3, GitHub annotations                  |
| Code quality | ESLint (typescript-eslint, eslint-plugin-playwright), Prettier |
| CI/CD        | GitHub Actions, Docker (`mcr.microsoft.com/playwright`)        |

## Project structure

```
├── .github/workflows/playwright.yml   CI pipeline
├── env/                               .env.<environment> files (.env.example is committed)
├── src/
│   ├── api/                           API clients (BaseClient → ProductClient, UserClient)
│   ├── data/                          Test data factories (users, payment cards)
│   ├── fixtures/                      Custom fixtures: pages, api, newUser, ad blocking
│   ├── pages/                         Page Objects + shared components (Header)
│   ├── types/                         Domain and API response types
│   └── utils/                         Env config, constants, network helpers
├── tests/
│   ├── setup/                         Global login setup + cleanup teardown
│   ├── api/                           REST API tests
│   ├── ui/                            UI feature tests
│   ├── e2e/                           Hybrid end-to-end journeys
│   └── visual/                        Visual regression tests + baselines
└── playwright.config.ts               Projects: setup · api · chromium · firefox · webkit · visual
```

### How the layers fit together

```mermaid
flowchart LR
  T[Test spec] --> F[Fixtures]
  F --> P[Page Objects]
  F --> A[API clients]
  F --> D[Data factory]
  P --> B[(Browser)]
  A --> S[(REST API)]
```

A test only asks for what it needs, for example `async ({ newUser, loginPage }) => …`. Fixtures build page objects, create the user through the API and clean it up afterwards, so specs read as business steps.

## Test coverage

| Feature                    | API                                                                                        | UI / E2E                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| **Account** (`@account`)   | Create → read → update → delete lifecycle, verify login (valid / invalid), duplicate email | Login and logout, wrong password, duplicate signup, saved session            |
| **Products** (`@products`) | Product list schema, unsupported method (405), brands, search, missing search term (400)   | Catalogue matches the API, search results match the API                      |
| **Cart** (`@cart`)         |                                                                                            | Quantity increments, removing items, guest is asked to log in at checkout    |
| **Checkout** (`@checkout`) |                                                                                            | Registered user: log in → add products → verify address → pay → order placed |
| **Visual** (`@visual`)     |                                                                                            | Header and login forms against Linux baselines                               |

Tests are tagged by **level** (`@api`, `@ui`, `@e2e`, `@visual`, `@smoke`) and by **feature**, so any slice of the suite can be run on its own.

## Getting started

**Prerequisites:** Node.js 20+ (see `.nvmrc`). Docker is needed only to update visual baselines.

```bash
npm ci
npx playwright install --with-deps
cp env/.env.example env/.env.dev
npm run test:smoke
```

### Configuration

Settings are read from `env/.env.<TEST_ENV>` (default `dev`). Variables already set in the shell or in CI take precedence. Missing required values fail fast with a clear message.

| Variable                    | Purpose                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `BASE_URL` / `API_BASE_URL` | Web app and REST API under test                                                                                                                  |
| `DEFAULT_PASSWORD`          | Password for generated users (store it as a secret in CI)                                                                                        |
| `BLOCK_ADS`                 | Block ad and analytics networks (default `true`)                                                                                                 |
| `WORKERS`                   | Override the number of parallel workers                                                                                                          |
| `BROWSER_CHANNEL`           | Use an installed browser, such as `chrome`, instead of the bundled Chromium (for OSes Playwright no longer ships browsers for, such as macOS 13) |
| `RECORD_VIDEO`              | Keep videos of failed tests (default `true`)                                                                                                     |

## Running tests

| Command                              | What it runs                                          |
| ------------------------------------ | ----------------------------------------------------- |
| `npm run test:smoke`                 | Critical-path tests (API + Chromium)                  |
| `npm run test:api`                   | All API tests                                         |
| `npm run test:chromium`              | All UI and E2E tests in Chromium                      |
| `npm run test:cross-browser`         | UI and E2E in Chromium, Firefox and WebKit            |
| `npm run test:e2e`                   | End-to-end journeys only                              |
| `npm run test:visual`                | Visual regression                                     |
| `npm run test:account`               | Account feature (API + UI)                            |
| `npm run test:products`              | Products feature (API + UI)                           |
| `npm run test:cart`                  | Cart feature                                          |
| `npm run test:checkout`              | Checkout feature                                      |
| `npm run test:ui`                    | Playwright UI mode (interactive)                      |
| `npm run test:headed` / `test:debug` | Watch the browser, or step through with the Inspector |
| `npm test`                           | Everything, all projects                              |

Run a single file or test with `npx playwright test tests/ui/cart.spec.ts --project=chromium` or `-g "<test title>"`.

### Reports

```bash
npm run report                                    # Playwright HTML report
npm run allure:generate && npm run allure:open    # Allure report
```

On failure the framework keeps a trace, a screenshot and a video (traces are kept on first retry in CI).

### Visual baselines

Font rendering differs between operating systems, so baselines are generated **only on Linux**, in the same Docker image CI uses:

```bash
npm run visual:update
```

## CI pipeline

```mermaid
flowchart LR
  Q[Typecheck · Lint · Format] --> API[API tests]
  Q --> UI[UI tests<br/>sharded 2×]
  Q --> V[Visual]
  API --> R[Merge reports<br/>HTML + Allure]
  UI --> R
  V --> R
  R -.-> P[GitHub Pages<br/>optional]
```

- Runs on every push to `main`, on pull requests, manually, and nightly. The nightly run adds Firefox and WebKit to the UI matrix.
- In CI: retries are set to 2, `test.only` fails the build, and failures appear as inline annotations on the pull request.
- The merged **Playwright HTML** and **Allure** reports are uploaded as artifacts. To publish them on GitHub Pages, set the repository variable `PUBLISH_REPORTS=true` and set _Settings → Pages → Source_ to _GitHub Actions_.
- Override the target with the repository variables `BASE_URL` and `API_BASE_URL` and the secret `DEFAULT_PASSWORD`. Defaults point at the public demo site, so a fork works with no setup.

## Design decisions

- **Hybrid E2E.** Creating a user through the UI takes about 20 seconds and fails for reasons unrelated to checkout. Creating it through the API takes milliseconds, so the UI time goes only to the journey under test.
- **Guest carts for cart tests.** The cart is tied to the browser session, so each test gets an isolated cart and tests can run in parallel without interfering.
- **Navigation waits for `domcontentloaded`.** Third-party scripts on the demo site can delay the `load` event by more than 30 seconds. Web-first assertions already wait for the elements a test needs.
- **The API client checks the response body.** This API always returns HTTP 200 and puts the real status in `responseCode`, so the client parses the body and tests assert on it.
- **Visual tests run in one browser at a fixed viewport.** Pixel comparison across engines produces noise, not signal.

## Notes

The application under test is a public demo site shared by many people. Its response time varies, and occasional slow responses are absorbed by the CI retry policy.

## License

[MIT](LICENSE)
