/**
 * checkout.spec.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Three automated browser checks for the QuickCart checkout page.
 *
 * TC-01  Successful checkout produces a confirmation with an order reference.
 * TC-02  Missing required name field blocks checkout.
 * TC-03  Changing product quantity updates the exact line total and order total.
 *
 * Design decisions
 * ─────────────────────────────────────────────────────────────────────────────
 * • Every test uses page.goto() so each starts from a fully clean state.
 * • Assertions target visible text / roles — no fixed waits (no page.waitForTimeout).
 * • data-testid attributes are preferred for stability over CSS or XPath.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHECKOUT_URL = `file://${path.join(__dirname, '..', 'index.html')}`;

/* ── Product constants (must match index.html PRODUCTS array) ──────────────── */
const P1 = { testId: 'P001', addBtn: 'add-P001', price: 1299 };   // Wireless Earbuds Pro
const P2 = { testId: 'P002', addBtn: 'add-P002', price: 499  };   // Slim Phone Case

/* ── Helper: format price as the page does ─────────────────────────────────── */
const fmt = n => '₹' + n.toLocaleString('en-IN');

/* ── Helper: navigate to a fresh checkout page ─────────────────────────────── */
async function freshPage(page) {
  await page.goto(CHECKOUT_URL);
  // Page is ready when the Place Order button is visible
  await expect(page.getByTestId('btn-place-order')).toBeVisible();
}

/* ═══════════════════════════════════════════════════════════════════════════
   TC-01 — Successful checkout shows a confirmation with a valid order ref
═══════════════════════════════════════════════════════════════════════════ */
test('TC-01: successful checkout produces a confirmation with an order reference', async ({ page }) => {
  await freshPage(page);

  // 1. Add product 1 to cart
  await page.getByTestId(P1.addBtn).click();

  // Cart row for P1 must become visible (product name visible in cart)
  await expect(page.getByTestId(`qty-${P1.testId}`)).toBeVisible();

  // 2. Fill in the required name field
  await page.getByTestId('cust-name').fill('Haritha Anbu');

  // 3. Click Place Order
  await page.getByTestId('btn-place-order').click();

  // 4. Assert: confirmation dialog is visible
  const overlay = page.locator('#confirmation-overlay');
  await expect(overlay).toBeVisible();

  // 5. Assert: heading reads "Order Placed!"
  await expect(page.locator('#confirm-heading')).toHaveText('Order Placed!');

  // 6. Assert: customer name is echoed correctly
  await expect(page.locator('#confirm-name')).toHaveText('Haritha Anbu');

  // 7. Assert: order reference is non-empty and matches expected pattern QC-XXXXX-XXXX
  const ref = page.getByTestId('order-ref');
  await expect(ref).toBeVisible();
  const refText = await ref.textContent();
  expect(refText?.trim()).toMatch(/^QC-[A-Z0-9]+-[A-Z0-9]+$/);
});

/* ═══════════════════════════════════════════════════════════════════════════
   TC-02 — Missing name field blocks checkout and shows a validation message
═══════════════════════════════════════════════════════════════════════════ */
test('TC-02: missing name field blocks checkout and shows a validation message', async ({ page }) => {
  await freshPage(page);

  // 1. Add a product so the cart is NOT empty (isolates the name-required error)
  await page.getByTestId(P2.addBtn).click();
  await expect(page.getByTestId(`qty-${P2.testId}`)).toBeVisible();

  // 2. Leave the name blank and attempt checkout
  await page.getByTestId('cust-name').fill('');
  await page.getByTestId('btn-place-order').click();

  // 3. Assert: validation message for missing name is visible
  const msgNameRequired = page.locator('#msg-name-required');
  await expect(msgNameRequired).toBeVisible();
  await expect(msgNameRequired).toContainText('Full name is required');

  // 4. Assert: confirmation overlay has NOT appeared
  await expect(page.locator('#confirmation-overlay')).not.toBeVisible();

  // 5. Assert: name input is visually highlighted as an error
  await expect(page.getByTestId('cust-name')).toHaveClass(/error-field/);

  // 6. Assert: previously entered optional fields are preserved (email/phone)
  //    (Fill them first so we can verify preservation after a failed submit)
  await page.getByTestId('cust-email').fill('haritha@example.com');
  await page.getByTestId('cust-phone').fill('+91 99999 11111');
  await page.getByTestId('btn-place-order').click();         // second attempt, still no name

  await expect(page.getByTestId('cust-email')).toHaveValue('haritha@example.com');
  await expect(page.getByTestId('cust-phone')).toHaveValue('+91 99999 11111');
});

/* ═══════════════════════════════════════════════════════════════════════════
   TC-03 — Changing product quantity updates the exact line total and order total
═══════════════════════════════════════════════════════════════════════════ */
test('TC-03: quantity change updates the exact line total and order total', async ({ page }) => {
  await freshPage(page);

  /* ── Step A: add P1 once; verify initial line total and order total ──────── */
  await page.getByTestId(P1.addBtn).click();
  await expect(page.getByTestId(`qty-${P1.testId}`)).toHaveText('1');
  await expect(page.getByTestId(`line-${P1.testId}`)).toHaveText(fmt(P1.price * 1));
  await expect(page.getByTestId('order-total')).toHaveText(fmt(P1.price * 1));

  /* ── Step B: increment quantity to 3; assert exact totals ───────────────── */
  await page.getByTestId(`inc-${P1.testId}`).click();
  await expect(page.getByTestId(`qty-${P1.testId}`)).toHaveText('2');
  await page.getByTestId(`inc-${P1.testId}`).click();
  await expect(page.getByTestId(`qty-${P1.testId}`)).toHaveText('3');

  const expectedLine3 = fmt(P1.price * 3);    // ₹3,897
  await expect(page.getByTestId(`line-${P1.testId}`)).toHaveText(expectedLine3);
  await expect(page.getByTestId('order-total')).toHaveText(expectedLine3);

  /* ── Step C: add P2 once; order total must reflect both products ─────────── */
  await page.getByTestId(P2.addBtn).click();
  await expect(page.getByTestId(`qty-${P2.testId}`)).toHaveText('1');

  const expectedTotal = fmt(P1.price * 3 + P2.price * 1);  // ₹3,897 + ₹499 = ₹4,396
  await expect(page.getByTestId('order-total')).toHaveText(expectedTotal);

  /* ── Step D: decrement P2 to 0 (remove); total reverts to P1 only ────────── */
  await page.getByTestId(`dec-${P2.testId}`).click();
  // After decrement to 0, the row is removed and total = P1 × 3 only
  await expect(page.getByTestId('order-total')).toHaveText(fmt(P1.price * 3));
});
