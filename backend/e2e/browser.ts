/** Test-only delivery and synthetic registrations. No real participant data is read. */
import { chromium, expect } from "@playwright/test";
import { testDatabase } from "../tests/database";
import { loadConfig } from "../src/config";
import { createApp } from "../src/app";
import { importRegistrations } from "../src/import";
import { mkdir } from "node:fs/promises";
const { db } = await testDatabase();
const dummyMode = process.env.TRIAD_TEST_DUMMY_OTP === "1";
const messages: { code: string }[] = [];
const config = loadConfig({
  DATABASE_URL: "postgresql://unused/triad_test",
  FRONTEND_ORIGIN: "http://localhost:3100",
  TOKEN_SECRET: "test-only-isolated-browser-secret-1234",
  NODE_ENV: "test",
  EVENT_START: "2026-10-14T13:00:00+05:30",
  EVENT_END: "2026-10-15T13:00:00+05:30",
});
await importRegistrations(db, [
  {
    id: "BROWSER-TEAM",
    members: [
      {
        registrationNumber: "251090050450",
        name: "Browser fixture leader",
        email: "browser@example.test",
        isLeader: true,
      },
    ],
  },
]);
const server = createApp(config, db, {
  available: true,
  mode: dummyMode ? "dummy" : "email",
  send: async (m) => {
    messages.push(m);
  },
}).listen(4100);
const next = Bun.spawn(["bun", "run", "dev", "--", "--port", "3100"], {
  cwd: new URL("../../", import.meta.url).pathname,
  env: {
    ...process.env,
    TRIAD_BROWSER_TEST: "1",
    NEXT_PUBLIC_API_ORIGIN: "http://localhost:4100",
  },
  stdout: "pipe",
  stderr: "pipe",
});
// Drain output without exposing local environment values.
void new Response(next.stdout).text();
void new Response(next.stderr).text();
let browser;
const failedRequests: string[] = [];
try {
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch("http://localhost:3100/sign-in");
      if (res.ok) break;
    } catch {}
    if (i === 119) throw new Error("Next preview did not start");
    await Bun.sleep(500);
  }
  browser = await chromium.launch({
    executablePath: process.env.TRIAD_CHROMIUM,
    headless: true,
  });
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("response", (response) => {
    if (response.status() >= 400 && response.url().includes("/api/v1"))
      failedRequests.push(
        `${response.status()} ${new URL(response.url()).pathname}`,
      );
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:3100/register");
  await page.getByLabel("Techfest registration number").fill("251090050450");
  await page.getByRole("button", { name: "Send verification code" }).click();
  await expect(
    page.getByRole("heading", {
      name: dummyMode ? "Enter test verification code" : "Check your email",
    }),
  ).toBeFocused();
  if (dummyMode)
    await expect(
      page.getByText(
        /Development test mode: enter 123456\. No email is sent\./,
      ),
    ).toBeVisible();
  await expect(page.getByRole("button", { name: /Resend in/ })).toBeDisabled();
  await page.getByLabel("Email verification code").fill(messages.at(-1)!.code);
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(
    page.getByRole("heading", { name: "Set your password" }),
  ).toBeFocused();
  await page
    .getByLabel("Password", { exact: true })
    .fill("browser-long-password-123");
  await page
    .getByLabel("Confirm password", { exact: true })
    .fill("mismatch-password");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.locator('main [role="alert"]')).toContainText(
    "same password twice",
  );
  await page
    .getByLabel("Confirm password", { exact: true })
    .fill("browser-long-password-123");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(
    page.getByRole("heading", { name: "Password saved" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Return to sign in" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  // Delay a real unauthenticated refresh response until after successful login.
  // It must not clear the newly authenticated navigation.
  let releaseRefresh!: () => void, captureRefresh!: () => void;
  const refreshHeld = new Promise<void>((r) => {
    releaseRefresh = r;
  });
  const refreshCaptured = new Promise<void>((r) => {
    captureRefresh = r;
  });
  await page.route(
    "http://localhost:4100/api/v1/sessions/current",
    async (route) => {
      const response = await route.fetch();
      captureRefresh();
      await refreshHeld;
      await route.fulfill({ response });
    },
    { times: 1 },
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await refreshCaptured;

  await page.getByLabel("Registration number", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Show password", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await page.keyboard.press("Enter");
  await page
    .getByLabel("Registration number", { exact: true })
    .fill("251090050450");
  await page
    .getByLabel("Password", { exact: true })
    .fill("browser-long-password-123");
  await page
    .getByRole("button", { name: "Show password", exact: true })
    .click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await page
    .getByRole("button", { name: "Hide password", exact: true })
    .click();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/my-team$/);
  releaseRefresh();
  await page.waitForTimeout(200);

  await expect(
    page.getByRole("heading", { name: "BROWSER-TEAM", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "My Team", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Log out", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Team name (2–60 characters)")
    .fill("Browser fixture team");
  await page.getByRole("button", { name: "Save team name" }).click();
  await expect(
    page.getByRole("heading", { name: "Browser fixture team", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Team name (2–60 characters)")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Participant 1", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Browser fixture leader", { exact: true }),
  ).toHaveCount(0);
  const username = page.getByLabel("Public username", { exact: true });
  await expect(username).toHaveAttribute("aria-describedby", "username-help");
  // A failed save must keep the form available and never claim success.
  await page.route("**/api/v1/participants/current/username", (route) =>
    route.fulfill({
      status: 409,
      contentType: "application/json",
      headers: {
        "Access-Control-Allow-Origin": config.FRONTEND_ORIGIN,
        "Access-Control-Allow-Credentials": "true",
      },
      body: JSON.stringify({
        error: {
          code: "USERNAME_TAKEN",
          message: "This username is already taken. Choose another.",
          fields: { username: "This username is already taken." },
        },
      }),
    }),
  );
  await username.fill("already_taken");
  await page.getByRole("button", { name: "Set username", exact: true }).click();
  await expect(page.locator("#username-error")).toContainText("already taken");
  await expect(username).toHaveAttribute("aria-invalid", "true");
  await page.unroute("**/api/v1/participants/current/username");
  await username.fill("Browser_Player");
  await username.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Your username", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("heading", { name: "browser_player", exact: true }),
  ).toBeVisible();
  await expect(username).toHaveCount(0);
  await expect(
    page.getByText("Username saved.", { exact: false }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "browser_player", exact: true }),
  ).toBeVisible();
  await expect(username).toHaveCount(0);
  await page.goto("http://localhost:3100/teams");
  await expect(
    page.getByText("browser_player · Leader", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Browser fixture leader", { exact: true }),
  ).toHaveCount(0);
  await mkdir("/tmp/triad-browser-review", { recursive: true });
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/my-team",
      "/teams",
      "/teams/BROWSER-TEAM",
      "/sign-in",
      "/register",
      "/forgot-password",
    ]) {
      await page.goto(`http://localhost:3100${route}`);
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      if (overflow)
        throw new Error(`Horizontal overflow at ${width}px: ${route}`);
    }
    await page.goto("http://localhost:3100/my-team");
    await expect(
      page.getByRole("button", { name: "Log out", exact: true }),
    ).toBeVisible();
    const overlap = await page.evaluate(() => {
      const a = document
        .querySelector('a[href="/my-team"]')!
        .getBoundingClientRect();
      const b = [...document.querySelectorAll("button")]
        .find((b) => b.textContent === "Log out")!
        .getBoundingClientRect();
      return (
        a.right > b.left &&
        b.right > a.left &&
        a.bottom > b.top &&
        b.bottom > a.top
      );
    });
    if (overlap) throw new Error("Account controls overlap");
    await page.screenshot({
      path: `/tmp/triad-browser-review/team-${width}.png`,
      fullPage: true,
    });
  }
  await page.goto("http://localhost:3100/forgot-password");
  await page.getByLabel("Techfest registration number").fill("251090050450");
  await page.getByRole("button", { name: "Send verification code" }).click();
  await page.getByLabel("Email verification code").fill(messages.at(-1)!.code);
  await page.getByRole("button", { name: "Verify code" }).click();
  await page
    .getByLabel("Password", { exact: true })
    .fill("browser-reset-password-123");
  await page
    .getByLabel("Confirm password", { exact: true })
    .fill("browser-reset-password-123");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(
    page.getByRole("heading", { name: "Password saved" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Log out", exact: true }),
  ).toHaveCount(0);
  await page.goto("http://localhost:3100/my-team");
  await expect(
    page.getByText("Sign in to view your automatically assigned team.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.goto("http://localhost:3100/sign-in");
  await page
    .getByLabel("Registration number", { exact: true })
    .fill("251090050450");
  await page
    .getByLabel("Password", { exact: true })
    .fill("browser-reset-password-123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/my-team$/);
  await db.query(
    "update triad.sessions set expires_at=now()-interval '1 second'",
  );
  await page.reload();
  await expect(
    page.getByText("Sign in to view your automatically assigned team.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.goto("http://localhost:3100/join-team");
  await expect(page).toHaveURL(/\/my-team$/);
  // Connection failures must never advance an OTP flow or claim saved account state.
  await page.route("http://localhost:4100/**", (route) => route.abort());
  await page.goto("http://localhost:3100/register");
  await page.getByLabel("Techfest registration number").fill("251090050450");
  await page.getByRole("button", { name: "Send verification code" }).click();
  await expect(page.locator('main [role="alert"]')).toContainText(
    "could not be reached",
  );
  await expect(page.getByLabel("Email verification code")).toHaveCount(0);
  await page.goto("http://localhost:3100/teams");
  await expect(page.locator('main [role="alert"]')).toContainText(
    "unavailable",
  );
  await page.goto("http://localhost:3100/");
  await expect(
    page.getByText("EVENT TIME TBA", { exact: true }).first(),
  ).toBeVisible();
  const storage = await page.evaluate(() => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
  }));
  const contents = JSON.stringify(storage);
  for (const secret of [
    "251090050450",
    "browser-long-password",
    "browser-reset-password",
    messages.at(-1)!.code,
  ])
    if (contents.includes(secret))
      throw new Error("Private authentication data in browser storage");
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(
    "Browser lifecycle, password confirmation, focus, resend state, privacy, expired sessions, unavailable states and 320/390/1440px layouts passed.",
  );
} catch (error) {
  console.error("Recent API failures:", failedRequests.slice(-10));
  const failedPage = browser?.contexts()[0]?.pages()[0];
  if (failedPage) {
    console.error(
      (
        await failedPage
          .locator("main")
          .innerText()
          .catch(() => "No main content")
      ).slice(0, 1200),
    );
    await mkdir("/tmp/triad-browser-review", { recursive: true });
    await failedPage
      .screenshot({
        path: "/tmp/triad-browser-review/failure.png",
        fullPage: true,
      })
      .catch(() => {});
  }
  throw error;
} finally {
  await browser?.close();
  next.kill();
  await next.exited;
  server.closeAllConnections();
  await new Promise<void>((r) => server.close(() => r()));
  await db.close();
}
