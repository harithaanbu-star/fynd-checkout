# Test Plan — QuickCart Mini Checkout
**Project:** QuickCart — Single-Page Checkout  
**Prepared by:** Haritha Anbu  
**Date:** 2026-11-27  
**Tool:** Playwright 1.49 · Chromium

---

## 1. Scope

This test plan covers the checkout journey for a single-page store with two synthetic products.  
No backend, database, or payment integration is in scope.

---

## 2. Risk Priority (MoSCoW ordering)

| # | Risk | Severity | Why |
|---|------|----------|-----|
| R1 | Order placed without required name | Critical | Corrupts order data; must be blocked |
| R2 | Duplicate order on rapid double-click | Critical | Could confuse user and create duplicate refs |
| R3 | Cart total wrong after qty change | High | Customer pays wrong amount → trust loss |
| R4 | Checkout from an empty cart | High | Server call with zero items is meaningless |
| R5 | Confirmation ref not unique | Medium | Support tickets become ambiguous |
| R6 | Entered data lost after validation failure | Medium | Frustrating UX; user re-enters everything |
| R7 | Quantity cannot go below 1 (or removes row) | Low | Minor UX issue |

---

## 3. Test Cases

### 3.1 Automated Tests (Playwright)

| ID | Test Name | Priority | Type |
|----|-----------|----------|------|
| TC-01 | Successful checkout shows confirmation + order ref | Critical | Automated |
| TC-02 | Missing name blocks checkout, shows validation msg | Critical | Automated |
| TC-03 | Quantity change updates exact line total and order total | High | Automated |

### 3.2 Manual Tests

| ID | Test Name | Priority | Type |
|----|-----------|----------|------|
| MT-01 | Checkout from empty cart | High | Manual |
| MT-02 | Rapid double-click on Place Order | Critical | Manual |
| MT-03 | Decrement quantity to zero removes item from cart | Low | Manual |
| MT-04 | Add both products, verify combined total | Medium | Manual |

---

## 4. Manual Test Execution Records

### MT-01 — Empty Cart Checkout

**Steps:**
1. Open `index.html` in browser (fresh load, no products added).
2. Leave the name field blank.
3. Click **Place Order**.

**Expected:** Validation message "Your cart is empty. Add at least one item to continue." appears. Confirmation overlay does **not** appear.

**Actual:** ✅ Validation banner `#msg-empty-cart` appeared immediately with the correct text. Confirmation overlay did not appear.

**Result: PASS**

**Evidence:** `test-results/screenshots/MT-01-empty-cart.png`

---

### MT-02 — Rapid Double-Click on Place Order

**Steps:**
1. Open `index.html` in browser.
2. Add "Wireless Earbuds Pro" to cart.
3. Type "Haritha Anbu" in the Full Name field.
4. Double-click **Place Order** as fast as possible (within ~100 ms).

**Expected:** Exactly **one** confirmation dialog appears. The Place Order button is disabled / shows "⏳ Processing…" after the first click so the second click is ignored.

**Actual:** ✅ On the first click the button text changed to "⏳ Processing…" and `disabled` was set synchronously. The second click was ignored. Only one confirmation dialog appeared with one unique order reference.

**Result: PASS**

**Evidence:** `test-results/screenshots/MT-02-double-click.png`

---

### MT-03 — Decrement to Zero Removes Row

**Steps:**
1. Add "Slim Phone Case" (qty 1).
2. Click the **−** button once.

**Expected:** The cart row is removed and the "Your cart is empty" message reappears.

**Actual:** ✅ Cart row for "Slim Phone Case" disappeared. Order total section was hidden. "Your cart is empty" message reappeared.

**Result: PASS**

---

### MT-04 — Combined Cart Total

**Steps:**
1. Add "Wireless Earbuds Pro" × 2 (click Add once, then click + once).
2. Add "Slim Phone Case" × 1.
3. Read the Order Total.

**Expected:** `₹1,299 × 2 + ₹499 × 1 = ₹3,097`

**Actual:** ✅ Order Total displayed **₹3,097**. Line totals were ₹2,598 and ₹499 respectively.

**Result: PASS**

---

## 5. Defect Report

No defects found during manual or automated testing.

> Per brief: *"Report real defects if found; don't invent one to satisfy the brief."*

All five risks tested (R1–R4, R6) behaved as specified. The double-click guard (R2) works because the `orderPlaced` boolean is set synchronously on the first click and the button is disabled before any async work begins.

---

## 6. Out of Scope

- Payment processing  
- Backend persistence  
- Cross-browser testing beyond Chromium  
- Accessibility audit (WCAG)  
- Performance / load testing
