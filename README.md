# QuickCart — Mini Checkout & Browser Test Suite

> **Fynd Hiring Hackathon Nov 2026 · SDET Intern Track**  
> *Submitted by Haritha Anbu*

---

## Overview

A self-contained, single-page checkout that lets customers add/remove two synthetic products, adjust quantities, and place an order. Three Playwright browser tests automate the key customer journeys. No backend, database, or external services are required.

---

## Project Structure

```
fynd-checkout/
├── index.html              ← Single-page checkout (pure HTML / CSS / JS)
├── playwright.config.js    ← Playwright configuration
├── package.json
├── tests/
│   └── checkout.spec.js    ← Three automated browser tests
├── TEST-PLAN.md            ← Full test plan with manual test results
└── test-results/
    ├── results.json        ← Machine-readable JSON output
    └── artifacts/          ← Failure screenshots / videos (if any)
```

---

## Products

| ID   | Name                | Price   |
|------|---------------------|---------|
| P001 | Wireless Earbuds Pro | ₹1,299 |
| P002 | Slim Phone Case      | ₹499   |

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| npm | ≥ 9 |

---

## Setup

```bash
# 1. Enter the project directory
cd fynd-checkout

# 2. Install npm dependencies (Playwright)
npm install

# 3. Download Chromium browser for Playwright
npx playwright install chromium
```

> **Corporate / restrictive network?** If you get an SSL certificate error run:
> ```bash
> set NODE_TLS_REJECT_UNAUTHORIZED=0
> npx playwright install chromium
> ```

---

## Run the Checkout Page (manual)

Just open the file in any browser — no server required:

```bash
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

---

## Run the Automated Browser Tests

```bash
# Headless (CI-friendly, default)
npm test

# Headed — watch the browser as tests run
npm run test:headed

# Open the HTML report after a run
npm run test:report
```

### Expected output

```
Running 3 tests using 1 worker

  ✓  TC-01: successful checkout produces a confirmation with an order reference  (1.2s)
  ✓  TC-02: missing name field blocks checkout and shows a validation message    (0.9s)
  ✓  TC-03: quantity change updates the exact line total and order total         (1.1s)

  3 passed (3.5s)
```

Machine-readable results are written to `test-results/results.json`.  
An HTML report is written to `playwright-report/index.html`.

---

## What Each Test Checks

| ID | Description | Key Assertions |
|----|-------------|----------------|
| TC-01 | Happy path: add item → fill name → place order | Confirmation dialog visible; heading = "Order Placed!"; name echoed; ref matches `QC-*` pattern |
| TC-02 | Missing name blocks checkout | Validation banner visible; confirmation overlay absent; entered email/phone preserved |
| TC-03 | Qty changes update totals exactly | Line total = price × qty; order total = sum of all line totals; removing last unit of a product removes the row |

---

## Tech Stack

`HTML5` · `CSS3` · `Vanilla JavaScript` · `Playwright 1.49` · `Node.js`

---

## Design Decisions

| Concern | Decision |
|---------|----------|
| Double-click guard | `orderPlaced` boolean + `button.disabled` set synchronously on first click before any async work |
| Clean test state | Every test calls `page.goto()` for a truly fresh DOM — no shared state between tests |
| Assertion style | Playwright `expect(locator).toBeVisible()` / `.toHaveText()` — no `waitForTimeout` fixed delays |
| Locator strategy | `data-testid` attributes for stability; fallback to semantic roles/text |
| Total calculation | Pure JS; no floating-point arithmetic (prices are integers in paise-free ₹) |

---

## Manual Test Summary

| ID | Scenario | Result |
|----|----------|--------|
| MT-01 | Checkout from empty cart | ✅ PASS — validation banner shown |
| MT-02 | Rapid double-click on Place Order | ✅ PASS — only one confirmation shown |
| MT-03 | Decrement qty to zero removes cart row | ✅ PASS — row removed, empty state restored |
| MT-04 | Mixed-product combined total | ✅ PASS — ₹3,097 displayed correctly |

No defects found. See [TEST-PLAN.md](TEST-PLAN.md) for full details.
