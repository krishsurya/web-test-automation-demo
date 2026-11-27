# E2E Demo: Playwright vs Cypress vs Selenium

Same tests (login, add/complete/delete todo, logout) written in all three tools against one tiny static app (`app/index.html`, login `admin` / `1234`).

## Run
```bash
npm install
npx playwright install        # browsers for Playwright
npm run test:playwright
npm run test:cypress
npm run test:selenium         # needs Chrome installed
npm run test:all
```

## Comparison (interview cheat sheet)
| | Selenium | Cypress | Playwright |
|---|---|---|---|
| Architecture | WebDriver protocol (HTTP) to browser driver | Runs inside the browser, same run loop as the app | CDP / native protocols over one WebSocket |
| Languages | Java, Python, JS, C#, Ruby | JS/TS only | JS/TS, Python, Java, .NET |
| Browsers | Chrome, Firefox, Edge, Safari, IE | Chrome family, Firefox, WebKit (experimental) | Chromium, Firefox, WebKit |
| Auto-wait | No: write explicit/fluent waits | Yes, retries assertions and queries | Yes, actionability checks and web-first assertions |
| Parallel | Selenium Grid / test runner | Cypress Cloud or split by spec | Built in (workers), sharding |
| Multi-tab / multi-origin | Yes | Limited (`cy.origin`) | Yes, multiple contexts/pages |
| Debugging | Logs, screenshots | Time-travel UI | Trace viewer, codegen, UI mode |
| Mobile | Appium | Viewport emulation | Device emulation |
| Best for | Legacy, multi-language, wide browser/grid needs | Fast front-end dev feedback | Modern cross-browser, CI, speed |

## Common questions, short answers
- **Why flaky tests?** Timing/race conditions, shared state, brittle selectors, network. Fix with auto-wait/explicit waits, isolated data, `data-testid`, retries as a last resort.
- **Implicit vs explicit vs fluent wait (Selenium)?** Implicit: global polling for element lookup. Explicit: `WebDriverWait` + condition. Fluent: explicit plus custom polling interval and ignored exceptions. Do not mix implicit and explicit.
- **Locator strategy?** Priority: role / test-id / label, then CSS, XPath last. Avoid positional and style-based selectors.
- **Page Object Model?** Class per page holding locators and actions, so UI changes touch one file. See `TodoPage` in the Playwright spec.
- **Playwright browser context?** Isolated incognito-like profile per test: cheap, fast, parallel-safe.
- **Cypress limitations?** Single tab, JS only, same-origin restrictions (`cy.origin`), commands are async-queued, not `await`able.
- **Handling auth fast?** Playwright `storageState`; Cypress `cy.session`; Selenium: set cookies after API login.
- **Mock network?** Playwright `page.route`; Cypress `cy.intercept`; Selenium: needs proxy/DevTools.
- **CI?** Headless, retries, trace/screenshot/video on failure as artifacts, sharding. See `.github/workflows/ci.yml`.
- **Test pyramid?** Many unit, fewer API/integration, few E2E on critical user journeys.
