import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { projects } from "../src/data.js";
import { pages } from "../src/pages.js";
mkdirSync(".audit", { recursive: true });
const db = ".audit/test-" + Date.now() + ".sqlite";
const child = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, PORT: "3138", INBOX: db },
  windowsHide: true,
});
const baseURL = "http://localhost:3138";
let browser;
try {
  await Promise.race([
    once(child.stdout, "data"),
    once(child, "exit").then(() => {
      throw Error("Server stopped");
    }),
  ]);
  browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const ctx = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  const p = await ctx.newPage(),
    errors = [],
    issues = [];
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => errors.push([p.url(), e.message]));
  p.on("response", (r) => {
    if (r.status() === 404 && !r.url().endsWith("404")) errors.push(r.url());
  });
  for (const path of pages.keys()) {
    const response = await p.goto(path);
    assert.equal(response.status(), path === "/404" ? 404 : 200);
    await p.evaluate(() => document.fonts.ready);
    for (const link of await p
      .locator("a")
      .evaluateAll((els) => els.map((a) => a.pathname)))
      assert(pages.has(link), link);
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await p.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow > 1) errors.push([path, width, overflow]);
      if (
        [390, 1440].includes(width) &&
        [
          "/",
          "/services",
          "/about",
          "/work/feeka",
          "/contact",
          "/work",
          "/process",
          "/services/development",
        ].includes(path)
      ) {
        await p.evaluate(() =>
          Promise.all(
            [...document.images].map((i) => {
              i.loading = "eager";
              return i.decode().catch(() => {});
            }),
          ),
        );
        await p.screenshot({
          path: ".audit/site" + path.replaceAll("/", "-") + width + ".jpg",
          quality: 76,
          fullPage: true,
        });
      }
    }

    const project = projects.find((x) => path === "/work/" + x.slug);
    if (project) {
      assert.equal(
        await p.locator(".title a").getAttribute("href"),
        project.url,
      );
      for (const mode of ["desktop", "phone"]) {
        await p.setViewportSize({
          width: mode === "phone" ? 390 : 1280,
          height: 850,
        });
        assert(
          await p
            .locator(".gallery")
            .evaluate((g) => g.scrollWidth === g.clientWidth),
        );
        await p.click(".demo." + mode);
        const image = p.locator(".viewer img");
        await image.waitFor({ state: "visible" });
        assert(
          await image.evaluate(
            (i) =>
              i.naturalHeight > i.naturalWidth * 3 &&
              i.parentElement.scrollWidth === i.parentElement.clientWidth,
          ),
        );
        await p.keyboard.press("Escape");
      }
    }
    if (!path.includes("/", 1) || path === "/work/feeka") {
      const result = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      for (const v of result.violations)
        issues.push([path, v.id, v.nodes.map((n) => n.target.join(" "))]);
    }
  }
  console.log(
    "Layouts",
    pages.size * 6,
    "axe",
    JSON.stringify(issues).slice(0, 500),
    "errors",
    errors.slice(0, 6),
  );
  writeFileSync(".audit/results.json", JSON.stringify({ issues, errors }));
  await p.goto("/work");
  await p.locator(".burger").click();
  await p.keyboard.press("Escape");
  assert.equal(await p.locator("dialog").isVisible(), false);
  await p.locator(".filters button").nth(2).click();
  assert.equal(await p.locator(".study:visible").count(), 3);
  await p.locator(".study:visible").first().click();
  await p.waitForURL("**/work/seven-guys");
  await p.goto("/contact");
  await p.locator("summary").first().click();
  assert(await p.locator("details p").first().isVisible());
  for (const [name, value] of Object.entries({
    name: "Test",
    email: "test@example.com",
    scope: "Testing the project inquiry",
    timeline: "Autumn",
  }))
    await p.fill("[name=" + name + "]", value);
  await p.click("form button");
  assert.match(await p.innerText("[role=status]"), /Choose/);
  await p.check("[name=service][value=design]");
  await p.click("form button");
  await p.getByText("Inquiry saved.", { exact: false }).waitFor();
  const store = new DatabaseSync(db, { readOnly: true });
  assert.equal(
    JSON.parse(store.prepare("SELECT brief FROM inquiries").get().brief).name,
    "Test",
  );
  store.close();
  for (const form of [{}, { website: "bot" }])
    assert.equal(
      (await p.request.post("/api/inquiries", { form })).status(),
      422,
    );
  for (let i = 0; i < 7; i++)
    await p.request.post("/api/inquiries", { form: {} });
  assert.equal(
    (await p.request.post("/api/inquiries", { form: {} })).status(),
    429,
  );
  await p.fill("[name=name]", "Rate test");
  await p.fill("[name=email]", "rate@example.com");
  await p.fill("[name=scope]", "Check request limit");
  await p.fill("[name=timeline]", "Winter");
  await p.check("[name=service][value=motion]");
  await p.click("form button");
  await p.getByText("Please wait ten minutes", { exact: false }).waitFor();
  console.log(
    "Menu, filtering, case links, FAQ, validation and SQLite receipt passed",
  );
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto("/");
  assert.deepEqual(
    await p
      .locator(".selected .study")
      .evaluateAll((links) => links.map((a) => a.pathname)),
    ["/work/jango", "/work/seven-guys", "/work/bunze", "/work/feeka"],
  );
  await p.waitForSelector(".hero canvas");
  await p.waitForTimeout(2500);
  await p.screenshot({ path: ".audit/live.jpg" });
  for (const [width, height] of [
    [1920, 1080],
    [1024, 768],
    [768, 1024],
    [360, 780],
    [390, 844],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(320);
    await p.screenshot({ path: ".audit/hero-" + width + ".jpg", quality: 85 });
  }
  await p.click(".burger");
  assert.equal(
    await p.locator(".burger").getAttribute("aria-expanded"),
    "true",
  );
  assert.equal(
    await p.evaluate(() => document.activeElement.matches(".close")),
    true,
  );
  await p.waitForTimeout(720);
  await p.screenshot({ path: ".audit/menu.jpg" });
  await p.click(".close");
  await p.waitForSelector("dialog", { state: "hidden" });
  await p.locator(".study img").first().scrollIntoViewIfNeeded();
  await p
    .locator(".study img")
    .first()
    .evaluate((i) => i.decode());
  await p.locator(".study img").first().hover();
  await p.waitForSelector(".study img.refracted");
  assert.equal(await p.locator(".study canvas").count(), 0);
  await p.locator(".sequence").scrollIntoViewIfNeeded();
  await p.waitForSelector(".pin canvas");
  await p.waitForTimeout(420);
  await p.screenshot({ path: ".audit/pin.jpg" });
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForSelector(".hero canvas");
  await p.click("#motion");
  assert.equal(await p.locator(".scene canvas").count(), 0);
  console.log(
    "Motion, refraction, sticky scene, reverse scroll and pause passed",
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(issues, []);
} finally {
  await browser?.close();
  child.kill();
}
