import assert from "node:assert/strict";
import { chromium, devices } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const url = process.env.PORTFOLIO_URL ?? "http://localhost:3000";
const out = process.env.PORTFOLIO_ARTIFACTS ?? "test-audit";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const results = [];

async function check(label, options, test) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await test(page, context);
    assert.deepEqual(errors, [], "Runtime errors");
    results.push(label);
    console.log("PASS", label);
  } finally {
    await context.close();
  }
}

const desktop = { viewport: { width: 1440, height: 900 } };
const capture = async (page, name) => {
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(out, name + ".png") });
};
const settle = (page, predicate, argument) =>
  page.waitForFunction(predicate, argument, { timeout: 8000 });
const noOverflow = async (page) =>
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
const chapter = (page, id) => page.locator(`nav a[href="#${id}"]:visible`).first();
const resumeLink = (page) => page.getByRole("link", { name: "View Resume" }).first();

try {
  await check("Desktop native wheel, frame scrubbing, and pinned boundary", desktop, async (page) => {
    const mediaRequests = [];
    await page.addInitScript(() => {
      const clear = CanvasRenderingContext2D.prototype.clearRect;
      window.particleDraws = 0;
      CanvasRenderingContext2D.prototype.clearRect = function (...args) {
        window.particleDraws++;
        return clear.apply(this, args);
      };
    });
    page.on("request", request => {
      if (/\.(mp3|mp4)(\?|$)/.test(request.url())) mediaRequests.push(request.url());
    });
    await page.goto(url, { waitUntil: "networkidle" });
    assert.deepEqual(mediaRequests, []);
    await noOverflow(page);
    const draws = async () => page.evaluate(() => window.particleDraws);
    const startDraws = await draws();
    await page.waitForTimeout(500);
    const particleBudget = (await draws()) - startDraws;
    assert.ok(particleBudget > 0 && particleBudget <= 17, `${particleBudget} clears in 500ms`);
    console.log(`Measured particle clears in 500ms: ${particleBudget}`);
    const response = await page.request.get(await resumeLink(page).getAttribute("href").then(href => new URL(href, url).href));
    assert.equal(response.status(), 200);
    assert.match(response.headers()["content-type"], /application\/pdf/);
    const travel = await page.evaluate(() => document.getElementById("hero").offsetHeight -
      document.querySelector(".hero-scene").offsetHeight);
    const frame = () => page.locator(".hero-sequence").getAttribute("data-frame").then(Number);
    await page.mouse.move(1000, 600);
    await page.mouse.wheel(0, travel * 0.88);
    await settle(page, () => Number(document.querySelector(".hero-sequence").dataset.frame) >= 122);
    const forward = await frame();
    assert.ok(await page.locator(".hero-discovery").evaluate(el => Number(getComputedStyle(el).opacity) > 0.95));
    await capture(page, "after-discovery");
    await page.mouse.wheel(0, -travel * 0.33);
    await settle(page, current => Number(document.querySelector(".hero-sequence").dataset.frame) < current - 25, forward);
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, () => document.querySelector(".hero-sequence").dataset.frame === "0");
    await page.evaluate(end => scrollTo(0, end - 10), travel);
    await settle(page, () => Math.abs(document.querySelector(".hero-scene").getBoundingClientRect().top) <= 1);
    await page.evaluate(end => scrollTo(0, end + 10), travel);
    await settle(page, () => Math.abs(document.querySelector(".hero-scene").getBoundingClientRect().top + 10) <= 2);
    await page.mouse.wheel(0, 4000);
    await settle(page, () => scrollY > 4000);
    await page.waitForTimeout(100);
    const offscreenDraws = await draws();
    await page.waitForTimeout(120);
    assert.equal(await draws(), offscreenDraws);
    await page.mouse.wheel(0, -8000);
    await settle(page, () => scrollY === 0 && !document.querySelector(".hero-intro").inert);

    // Small, decaying wheel deltas approximate a touchpad gesture on Chromium.
    await page.waitForTimeout(160);
    for (const delta of [24, 46, 84, 116, 146, 147, 120, 82, 54, 30, 18]) {
      await page.mouse.wheel(0, delta);
      await page.waitForTimeout(25);
    }
    await settle(page, () => scrollY > 500 && Number(document.querySelector(".hero-sequence").dataset.frame) > 25);
    for (const delta of [60, 110, 180, 205, 190, 125, 74, 48, 22]) {
      await page.mouse.wheel(0, -delta);
      await page.waitForTimeout(25);
    }
    await settle(page, () => scrollY < 250 && Number(document.querySelector(".hero-sequence").dataset.frame) < 15);
  });

  await check("Keyboard chapter links, deep link, and Back", desktop, async (page) => {
    await page.goto(url + "/#discovery");
    await settle(page, () => Number(getComputedStyle(document.querySelector(".hero-discovery")).opacity) > 0.95);
    assert.equal(await chapter(page, "discovery").getAttribute("aria-current"), "location");
    const intro = page.locator('nav a[href="#hero"]:visible').first();
    await intro.focus();
    await page.keyboard.press("Enter");
    await settle(page, () => location.hash === "#hero" && scrollY === 0 &&
      document.querySelector(".hero-sequence").dataset.frame === "0");
    const explore = page.getByRole("link", { name: "Explore My Work" });
    await explore.waitFor();
    await explore.focus();
    await page.keyboard.press("Enter");
    await settle(page, () => location.hash === "#work" && document.querySelector('#work').getBoundingClientRect().top < 100);
    await page.goBack();
    await settle(page, () => location.hash === "#hero" && scrollY === 0);
    await page.keyboard.press("PageDown");
    await settle(page, () => scrollY > 300);
    await page.keyboard.press("Home");
    await settle(page, () => scrollY === 0);
    for (const id of ["discovery", "work", "system", "experiments", "person", "horizon"]) {
      const link = chapter(page, id);
      await link.click();
      await settle(page, chapterId => {
        const target = document.getElementById(chapterId);
        return location.hash === "#" + chapterId && Math.abs(target.getBoundingClientRect().top - (chapterId === "discovery" ? 0 : 72)) <= 2 &&
          document.querySelector(`nav a[aria-current][href="#${chapterId}"]`);
      }, id);
    }
  });

  await check("Mobile touch scrubbing with compact frames and chapter navigation", devices["Pixel 7"], async (page, context) => {
    const requested = [];
    const sequenceRequests = [];
    page.on("request", request => {
      if (/\.(mp3|mp4)(\?|$)/.test(request.url())) requested.push(request.url());
      if (request.url().includes("/hero-frames/")) sequenceRequests.push(request.url());
    });
    await page.goto(url);
    await noOverflow(page);
    assert.equal(await page.locator(".decorative-cursor").evaluate(el => getComputedStyle(el).display), "none");
    const client = await context.newCDPSession(page);
    const touch = (type, y) => client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x: 220, y }],
    });
    await touch("touchStart", 690);
    for (const y of [660, 620, 550, 475, 390, 310, 250]) await touch("touchMove", y);
    await touch("touchEnd");
    await settle(page, () => scrollY > 180 && Number(document.querySelector(".hero-sequence").dataset.frame) > 7);
    const menu = page.getByRole("button", { name: "Toggle navigation menu" });
    // Wait for touch inertia to end before tapping another control.
    await page.evaluate(() => new Promise(resolve => {
      let timer = setTimeout(finish, 140);
      function finish() {
        window.removeEventListener("scroll", wait);
        resolve();
      }
      function wait() {
        clearTimeout(timer);
        timer = setTimeout(finish, 140);
      }
      window.addEventListener("scroll", wait, { passive: true });
    }));
    await menu.tap();
    await menu.and(page.locator('[aria-expanded="true"]')).waitFor();
    await chapter(page, "discovery").tap();
    await settle(page, () => location.hash === "#discovery");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    const discovery = page.locator(".hero-discovery");
    await settle(page, () => getComputedStyle(document.querySelector(".hero-discovery")).opacity === "1");
    assert.ok(await discovery.isVisible());
    await menu.tap();
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.deepEqual(requested, []);
    assert.ok(sequenceRequests.length > 1 && sequenceRequests.every(url => url.includes("/hero-frames/compact/")));
  });

  await check("Reduced motion and 320px reflow", { viewport: { width: 320, height: 640 }, reducedMotion: "reduce" }, async (page) => {
    await page.goto(url + "/#discovery");
    await noOverflow(page);
    assert.equal(await page.locator(".hero-discovery").evaluate(el => getComputedStyle(el).opacity), "1");
    assert.equal(await page.locator(".hero-sequence").getAttribute("data-frame"), null);
    assert.equal(await page.locator(".hero-scene").evaluate(el => getComputedStyle(el).position), "static");
    await page.goto(url + "/#work");
    for (const project of ["QueryMate", "Agentic RAG", "AI Sentinel", "Podcast OS"]) {
      await page.getByRole("button", { name: new RegExp(project) }).click();
      await noOverflow(page);
    }
  });

  await check("Desktop motion preference change", { ...desktop, reducedMotion: "reduce" }, async (page) => {
    await page.goto(url + "/#discovery");
    assert.equal(await page.locator(".hero-discovery").evaluate(el => getComputedStyle(el).opacity), "1");
    assert.equal(await page.locator(".hero-sequence").getAttribute("data-frame"), null);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await chapter(page, "discovery").click();
    await settle(page, () => document.querySelector(".hero-scene").parentElement.classList.contains("pin-spacer"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await settle(page, () => !document.querySelector(".hero-sequence").hasAttribute("data-frame"));
  });
  await check("JavaScript-free discovery", { ...desktop, javaScriptEnabled: false }, async (page) => {
    await page.goto(url + "/#discovery");
    assert.equal(await page.locator(".hero-discovery").evaluate(el => getComputedStyle(el).opacity), "1");
    assert.equal(await page.locator(".hero-scene").evaluate(el => getComputedStyle(el).position), "static");
  });

  await check("Lazy demos, EV pause, verified project links, and audio opt-in", desktop, async (page) => {
    const audio = [];
    page.on("request", request => { if (request.url().includes(".mp3")) audio.push(request.url()); });
    await page.goto(url);
    const fault = page.getByRole("button", { name: /Simulate Hardware Fault/ });
    const power = page.locator(".tabular-nums").first();
    const initial = await power.textContent();
    await page.waitForTimeout(1300);
    assert.equal(await power.textContent(), initial);
    await fault.scrollIntoViewIfNeeded();
    await settle(page, value => document.querySelector(".tabular-nums").textContent !== value, initial);
    await fault.focus();
    await page.keyboard.press("Enter");
    assert.ok(await page.getByRole("status").filter({ hasText: "AUTO-TICKET" }).isVisible());
    await page.keyboard.press("Enter");
    assert.equal(await page.getByRole("status").filter({ hasText: "AUTO-TICKET" }).count(), 0);
    await chapter(page, "horizon").first().click();
    await settle(page, () => !document.querySelector(".tabular-nums").checkVisibility() ||
      document.querySelector(".tabular-nums").getBoundingClientRect().bottom < 0);
    await page.waitForTimeout(100);
    const parked = await power.textContent();
    await page.waitForTimeout(1300);
    assert.equal(await power.textContent(), parked);
    await page.getByRole("button", { name: /QueryMate/ }).click();
    await page.getByText("querymate-duckdb-sandbox.sql").waitFor();
    await page.getByRole("button", { name: "Anomaly Spike" }).click();
    assert.ok(await page.getByText(/PERCENTILE_CONT/).isVisible());
    await page.getByRole("button", { name: /Agentic RAG/ }).click();
    await page.getByText("SIMULATED FINANCIAL REASONING").waitFor();
    await page.getByRole("button", { name: /Run Agent Step/ }).click();
    await page.getByText("✓ Citation Linked").waitFor();
    await page.getByRole("button", { name: /AI Sentinel/ }).click();
    assert.equal(await page.getByRole("link", { name: /Inspect Code/ }).getAttribute("href"), "https://github.com/SiddSynth/AI-Sentinal");
    await page.getByRole("button", { name: /Podcast OS/ }).click();
    assert.equal(await page.getByRole("link", { name: /Inspect Code/ }).getAttribute("href"), "https://github.com/SiddSynth/Podcast-OS");
    assert.ok(await page.getByText("PROJECT 07 OF 07").isVisible());
    await capture(page, "after-projects");
    await page.getByRole("button", { name: /EV Charger/ }).click();
    assert.equal(await power.textContent(), parked);
    await page.getByRole("button", { name: /QueryMate/ }).click();
    assert.ok(await page.getByText(/PERCENTILE_CONT/).isVisible());

    await chapter(page, "system").click();
    await page.getByRole("button", { name: /DATA/ }).first().click();
    await page.getByText("SCHEMA_INGEST_02").waitFor();
    await chapter(page, "experiments").click();
    await page.getByRole("button", { name: "executive" }).click();
    await page.getByText("EXECUTIVE IMPACT OVERVIEW").waitFor();
    const swarms = page.getByRole("button", { name: /Local Agent.*Swarms/ });
    await swarms.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: /Dispatch Task/ }).click();
    await page.getByText(/AGENT_03 \[CRITIC\]/).waitFor();
    assert.deepEqual(audio, []);
    await page.getByRole("button", { name: "Play ambient audio" }).click();
    await page.getByRole("button", { name: "Mute ambient audio" }).waitFor();
    assert.ok(audio.length > 0);
    await page.getByRole("button", { name: "Mute ambient audio" }).click();
    await page.getByRole("button", { name: "Play ambient audio" }).waitFor();
  });
} finally {
  await browser.close();
}
console.log(`${results.length} browser scenarios passed`);
