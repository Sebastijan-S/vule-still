import { test, expect, type Page, type BrowserContext } from "@playwright/test";

test.use({ actionTimeout: 15000 });
test.skip(!process.env.VULE_REVIEW_OWNER_EMAIL || !process.env.VULE_REVIEW_OWNER_PASSWORD, "Use the stdin-based review runner with authorized owner credentials.");
const origin = process.env.VULE_REVIEW_ORIGIN ?? "http://127.0.0.1:3100";
test.use({ baseURL: origin });
let session: Awaited<ReturnType<BrowserContext["storageState"]>>;
test.beforeAll(async ({ browser }) => {
  expect(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname).toBe("xfbjgxtgvlyndonhlupm.supabase.co");
  const context = await browser.newContext(), page = await context.newPage();
  await page.goto(`${origin}/administrator`);
  await page.getByLabel("Imejl adresa").fill(process.env.VULE_REVIEW_OWNER_EMAIL!);
  await page.getByLabel("Lozinka", { exact: true }).fill(process.env.VULE_REVIEW_OWNER_PASSWORD!);
  await page.getByRole("button", { name: "Prijavi se", exact: true }).click();
  await expect(page.getByRole("button", { name: "Dodaj ručni termin", exact: true })).toBeVisible({ timeout: 20000 });
  session = await context.storageState(); await context.close();
});
test.beforeEach(async ({ context, page }) => {
  await context.addCookies(session.cookies);
  // Fail closed: no actual schedule/template/booking writes from this suite.
  await page.route("**/rest/v1/rpc/*", route => /\/(save_|publish_|prepare_)/.test(route.request().url()) ? route.abort("blockedbyclient") : route.continue());
  await page.route("**/api/owner/reservations", route => route.request().method() === "POST" ? route.abort("blockedbyclient") : route.continue());
});
const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

for (const width of [360, 390, 768, 1280]) test(`simplified administration, week picker and template at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/administracija");
  await expect(page.getByRole("button", { name: "Dodaj ručni termin", exact: true })).toBeVisible();
  await expect(page.getByText("Pregled termina i svakodnevno upravljanje za jednog frizera na obe lokacije.")).toHaveCount(0);
  await expect(page.getByText(/Ručni termin rezerviše dolazak klijenta/)).toHaveCount(0);
  await expect(page.locator("main > .field-help")).toHaveText(/Potvrđene rezervacije za izabrani dan: \d+/);
  await expect(page.locator(".owner-footer")).toHaveText("Vule Still · Administracija · Srbija");
  await fits(page);
  await page.goto("/raspored");
  const picker = page.getByLabel("Izaberi nedelju", { exact: true });
  await expect(picker).toBeEnabled();
  await expect(page.getByRole("button", { name: "Ova nedelja", exact: true })).toHaveCount(0);
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  await expect(page.locator(".schedule-view").getByRole("button")).toHaveText(["Nacrt", "Objavljeno"]);
  await expect(page.locator(".schedule-badge")).toHaveCount(0);
  await expect(page.getByText("Vreme u Srbiji · 24h", { exact: true })).toHaveCount(0);
  const inputBox = (await picker.boundingBox())!;
  const previous = (await page.getByRole("button", { name: "Prethodna nedelja" }).boundingBox())!;
  const next = (await page.getByRole("button", { name: "Sledeća nedelja" }).boundingBox())!;
  expect(Math.abs(previous.y - inputBox.y)).toBeLessThan(2);
  expect(Math.abs(next.y - inputBox.y)).toBeLessThan(2);
  expect(inputBox.x).toBeGreaterThan(previous.x + previous.width);
  expect(inputBox.x + inputBox.width).toBeLessThan(next.x);
  await fits(page);
  await page.screenshot({ path: `test-results/admin-review-schedule-${width}.png`, fullPage: true, style: "nextjs-portal { visibility:hidden }" });
  await page.goto("/administrator/sablon");
  await expect(page.getByRole("button", { name: "Sačuvaj uobičajenu nedelju", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Učitaj sačuvanu verziju", exact: true })).toHaveCount(0);
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  await expect(page.getByText(/Sačuvaj smene koje najčešće ponavljaš/)).toHaveCount(0);
  await fits(page);
});

test("confirmed count follows selected day/period and location without counting cancellations", async ({ page }) => {
  await page.goto("/administracija");
  await page.route("**/api/owner/reservations?**", route => {
    const date = new URL(route.request().url()).searchParams.get("from")!;
    return route.fulfill({ json: { server_time: `${date}T06:00:00Z`, reservations: [
      ...["confirmed", "confirmed", "cancelled"].map((status, i) => ({ id: `fixture-${i}`, status, attendee_name: "Review fixture", service_name: "Brada", service_id: "fixture", duration_minutes: 10, starts_at: `${date}T1${i}:00:00Z`, ends_at: `${date}T1${i}:10:00Z`, location_id: i === 0 ? "10000000-0000-4000-8000-000000000002" : "10000000-0000-4000-8000-000000000001", location_name: i === 0 ? "Neuzina" : "Zrenjanin", version: 1 })),
    ] } });
  });
  await page.getByRole("button", { name: "Osveži pregled", exact: true }).click();
  await expect(page.locator("main > .field-help")).toHaveText("Potvrđene rezervacije za izabrani dan: 2");
  await page.getByRole("combobox", { name: "Prikaz", exact: true }).selectOption("week");
  await expect(page.locator("main > .field-help")).toHaveText("Potvrđene rezervacije za izabrani period: 2");
  await page.getByRole("combobox", { name: "Filter lokacije", exact: true }).selectOption("10000000-0000-4000-8000-000000000002");
  await expect(page.locator("main > .field-help")).toHaveText("Potvrđene rezervacije za izabrani period: 1");
});

test("template save posts zero buffer; reload is offered only after a conflicting save", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  let calls = 0, latest: unknown;
  await page.route("**/rest/v1/rpc/save_owner_schedule_template", async route => {
    const body = route.request().postDataJSON(); expect(body.p_gap).toBe(0); calls++;
    latest = { entries: body.p_entries, revision: body.p_expected_revision + 1, travel_gap_minutes: 0 };
    return calls === 1 ? route.fulfill({ json: latest }) : route.fulfill({ status: 400, json: { code: "P0001", message: "TEMPLATE_CHANGED" } });
  });
  await page.route("**/rest/v1/rpc/get_owner_schedule_template", route => route.fulfill({ json: latest }));
  await page.goto("/administrator/sablon");
  await page.getByRole("button", { name: "Izmeni uobičajenu smenu — Neuzina, Ponedeljak", exact: true }).click();
  await page.getByLabel("Početak smene").fill("17:10");
  await page.getByRole("button", { name: "Primeni u šablonu", exact: true }).click();
  await page.getByRole("button", { name: "Sačuvaj uobičajenu nedelju", exact: true }).click();
  await expect(page.locator("main .form-success")).toContainText("Uobičajena nedelja je sačuvana");
  await expect(page.getByRole("button", { name: "Učitaj sačuvanu verziju", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Izmeni uobičajenu smenu — Neuzina, Ponedeljak", exact: true }).click();
  await page.getByLabel("Početak smene").fill("17:20");
  await page.getByRole("button", { name: "Primeni u šablonu", exact: true }).click();
  await page.getByRole("button", { name: "Sačuvaj uobičajenu nedelju", exact: true }).click();
  await expect(page.locator("main .form-error[role=alert]")).toContainText("Druga sesija je promenila šablon");
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "Učitaj sačuvanu verziju", exact: true }).click();
  await expect(page.getByRole("button", { name: "Učitaj sačuvanu verziju", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Sačuvaj uobičajenu nedelju", exact: true })).toBeDisabled();
  expect(calls).toBe(2);
});
