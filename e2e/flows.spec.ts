import { expect, test, type Page } from "@playwright/test";

const STUB = "http://localhost:9010";

/** Signs in as a stand-in user the way the app stores a session, then opens `path`. */
async function signIn(page: Page, role: "farmer" | "driver" | "customer", path: string) {
  const res = await page.request.post(`${STUB}/api/auth/login`, { data: { email: `${role}@example.test`, password: "stand-in" } });
  const { token, refreshToken } = await res.json();
  await page.goto("/legal-check-not-found").catch(() => undefined);
  await page.evaluate(
    ([t, r, role]) => {
      localStorage.setItem("fn_session", JSON.stringify({ id: `e2e-${Date.now()}`, token: t, refreshToken: r }));
      localStorage.setItem("fn_role", JSON.stringify(role.toUpperCase()));
    },
    [token, refreshToken, role] as const,
  );
  await page.goto(path);
}

test.beforeEach(async ({ request }) => {
  await request.post(`${STUB}/__reset`);
});

test("legal pages are public and readable", async ({ page }) => {
  for (const [path, heading] of [
    ["/terms", "Terms of service"],
    ["/privacy", "Privacy policy"],
    ["/refunds", "Refunds and cancellations"],
    ["/cookies", "Cookies"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
});

test("drivers only see a trip once every order in it is packed", async ({ page, request }) => {
  await signIn(page, "driver", "/jobs?tab=available");
  await expect(page.getByText("5 more orders are being packed")).toBeVisible();
  await expect(page.getByText("Nothing waiting right now")).toBeVisible();

  // The farm packs FN-14, the other half of FN-15's trip.
  const farm = await (await request.post(`${STUB}/api/auth/login`, { data: { email: "farmer@example.test", password: "stand-in" } })).json();
  await request.patch(`${STUB}/api/orders/14/packing`, { headers: { Authorization: `Bearer ${farm.token}` }, data: { packageCount: 2, weightKg: 12, chilled: false } });
  await page.reload();
  await expect(page.getByText("2 orders, one trip")).toBeVisible();
  await expect(page.getByText("5 boxes · 18 kg")).toBeVisible();

  await page.getByRole("button", { name: "Accept all 2" }).click();
  await expect(page.getByText("Trip accepted: 2 orders")).toBeVisible();
  const orders = await (await request.get(`${STUB}/__orders`)).json();
  expect(orders.filter((o: { status: string }) => o.status === "ASSIGNED").map((o: { id: number }) => o.id)).toEqual([14, 15]);
});

test("farmers see orders to pack together and record what's in the box", async ({ page, request }) => {
  await signIn(page, "farmer", "/orders");
  const row = page.getByRole("button", { name: /^FN-14 / });
  await expect(row.getByText("Pack with FN-15")).toBeVisible();
  await row.click();
  await expect(page.getByText("Pack together with FN-15.")).toBeVisible();

  const box = page.getByRole("region", { name: "What's in the box" });
  await box.getByLabel("Boxes or bags").fill("2");
  await box.getByLabel("Total weight").fill("26");
  await box.getByRole("button", { name: "Save packing" }).click();
  await expect(page.getByText("Packing saved")).toBeVisible();

  const log: string[] = await (await request.get(`${STUB}/__log`)).json();
  expect(log).toContain('PATCH /api/orders/14/packing {"packageCount":2,"weightKg":26,"chilled":false}');
});
