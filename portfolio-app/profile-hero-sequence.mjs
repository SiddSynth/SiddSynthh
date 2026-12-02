import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, devices, webkit } from "playwright";

const url = process.env.PORTFOLIO_URL ?? "http://localhost:3000";
const out = process.env.PORTFOLIO_ARTIFACTS ?? "test-audit";
const desktop = { viewport: { width: 1440, height: 900 } };
const runWebKit = process.env.PORTFOLIO_WEBKIT === "1";
const selector = ".hero-sequence";
await mkdir(out, { recursive: true });

function observeRendering() {
  const stats = { frames: [], longTasks: [], currentBytes: 0, peakBytes: 0 };
  window.heroProfile = stats;
  new PerformanceObserver(list => stats.longTasks.push(...list.getEntries().map(entry => entry.duration)))
    .observe({ type: "longtask", buffered: true });
  new MutationObserver(records => {
    for (const { target } of records) {
      if (!target.matches(".hero-sequence") || !target.hasAttribute("data-frame")) continue;
      stats.frames.push({ frame: Number(target.dataset.frame), time: performance.now() });
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-frame"] });

  const surfaces = new WeakMap();
  const decode = window.createImageBitmap.bind(window);
  window.createImageBitmap = async (...args) => {
    const bitmap = await decode(...args);
    const bytes = bitmap.width * bitmap.height * 4;
    surfaces.set(bitmap, bytes);
    stats.currentBytes += bytes;
    stats.peakBytes = Math.max(stats.peakBytes, stats.currentBytes);
    return bitmap;
  };
  const close = ImageBitmap.prototype.close;
  ImageBitmap.prototype.close = function () {
    stats.currentBytes -= surfaces.get(this) ?? 0;
    surfaces.delete(this);
    return close.call(this);
  };
}

const metrics = async cdp => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(({ name, value }) => [name, value]));
const waitFrame = (page, frame) => page.waitForFunction(index =>
  document.querySelector(".hero-sequence").dataset.frame === String(index), frame, { timeout: 15000 });
const scrollFrame = (page, frame) => page.evaluate(index => {
  const travel = document.querySelector(".hero-journey").offsetHeight - document.querySelector(".hero-scene").offsetHeight;
  scrollTo(0, Math.round(travel * index / 142));
}, frame);
const screenshot = (page, name) => page.screenshot({ path: path.join(out, name + ".png") });

const readPixels = page => page.locator(selector).evaluate(canvas => {
  const pixels = canvas.getContext("2d").getImageData(canvas.width / 3, canvas.height / 3, 48, 48).data;
  let hash = 0;
  for (const value of pixels) hash = (hash * 31 + value) | 0;
  return hash;
});

async function sweep(page, cdp, name, from, to, duration) {
  const before = await metrics(cdp);
  const sample = await page.evaluate(({ from, to, duration }) => new Promise(resolve => {
    const travel = document.querySelector(".hero-journey").offsetHeight - document.querySelector(".hero-scene").offsetHeight;
    const frames = window.heroProfile.frames.length;
    const tasks = window.heroProfile.longTasks.length;
    const times = [];
    let start;
    let previous;
    const run = now => {
      start ??= now;
      if (previous !== undefined) times.push(now - previous);
      previous = now;
      const progress = Math.min(1, (now - start) / duration);
      scrollTo(0, Math.round(travel * (from + (to - from) * progress) / 142));
      if (progress < 1) requestAnimationFrame(run);
      else resolve({ frames, tasks, times, ends: performance.now() });
    };
    requestAnimationFrame(run);
  }), { from, to, duration });
  await waitFrame(page, to);
  const result = await page.evaluate(({ frames, tasks, ends }) => ({
    draws: window.heroProfile.frames.slice(frames),
    longTasks: window.heroProfile.longTasks.slice(tasks),
    settleMs: Math.max(0, (window.heroProfile.frames.at(-1)?.time ?? ends) - ends),
  }), sample);
  const after = await metrics(cdp);
  const intervals = [...sample.times].sort((a, b) => a - b);
  const drawIntervals = result.draws.slice(1).map((draw, index) => draw.time - result.draws[index].time).sort((a, b) => a - b);
  const p95 = values => values[Math.max(0, Math.ceil(values.length * 0.95) - 1)] ?? null;
  return {
    name, duration, drawnFrames: new Set(result.draws.map(row => row.frame)).size,
    animationCallbackP95Ms: p95(intervals), displayedImageIntervalP95Ms: p95(drawIntervals),
    callbacksOver16_7Ms: intervals.filter(ms => ms > 16.7).length,
    taskMs: (after.TaskDuration - before.TaskDuration) * 1000,
    layoutPasses: after.LayoutCount - before.LayoutCount,
    longTasks: result.longTasks, settleMs: result.settleMs,
  };
}

const browser = await chromium.launch({ channel: "msedge" });
const reports = [];
const networkChecks = {};
try {
  for (const [label, options] of [["desktop", desktop], ["mobile", devices["Pixel 7"]]]) {
    const context = await browser.newContext(options);
    try {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.addInitScript(observeRendering);
      const cdp = await context.newCDPSession(page);
      await cdp.send("Performance.enable");
      await cdp.send("Network.enable");
      const requests = new Map();
      cdp.on("Network.responseReceived", ({ requestId, response }) => {
        if (response.url.includes("/hero-frames/")) requests.set(requestId, { bytes: 0 });
      });
      cdp.on("Network.dataReceived", ({ requestId, encodedDataLength }) => {
        const request = requests.get(requestId);
        if (request) request.bytes += encodedDataLength;
      });
      const bytes = () => [...requests.values()].reduce((sum, row) => sum + row.bytes, 0);

      await page.goto(url, { waitUntil: "domcontentloaded" });
      await waitFrame(page, 0);
      const initial = await metrics(cdp);
      const cold = await sweep(page, cdp, "cold forward", 0, 142, 6500);
      const coldBytes = bytes();
      const reverse = await sweep(page, cdp, "warm reverse", 142, 0, 6500);
      const warm = await sweep(page, cdp, "warm rapid forward", 0, 142, 2200);
      const warmBytes = Math.max(0, bytes() - coldBytes);
      assert.ok(cold.drawnFrames >= 125 && reverse.drawnFrames >= 125, JSON.stringify({ cold, reverse }));

      await scrollFrame(page, 78);
      await waitFrame(page, 78);
      const portalPixels = await readPixels(page);
      await screenshot(page, label + "-portal-crossing");
      const countAtStop = await page.evaluate(() => window.heroProfile.frames.length);
      await page.waitForTimeout(600);
      assert.equal(await page.evaluate(() => window.heroProfile.frames.length), countAtStop);
      for (const frame of [51, 94, 63, 100, 49, 78]) {
        await scrollFrame(page, frame);
        await waitFrame(page, frame);
      }
      assert.equal(await readPixels(page), portalPixels, "Identical pixels at frame 78 after changing direction");
      assert.equal(await page.locator(".hero-intro").evaluate(el => getComputedStyle(el).opacity), "0");
      assert.equal(await page.locator(".hero-discovery").evaluate(el => getComputedStyle(el).opacity), "0");

      const sizeBefore = await page.locator(selector).evaluate(el => [el.width, el.height]);
      const viewport = label === "desktop" ? { width: 1180, height: 740 } : { width: 380, height: 740 };
      await page.setViewportSize(viewport);
      await page.waitForFunction(previous => {
        const canvas = document.querySelector(".hero-sequence");
        return canvas.width !== previous[0] || canvas.height !== previous[1];
      }, sizeBefore);
      await scrollFrame(page, 124);
      await waitFrame(page, 124);
      assert.equal(await page.locator(".hero-discovery").evaluate(el => getComputedStyle(el).opacity), "1");
      await screenshot(page, label + "-mountains");

      const final = await metrics(cdp);
      const memory = await page.evaluate(() => ({
        liveBitmapBytes: window.heroProfile.currentBytes,
        peakBitmapBytes: window.heroProfile.peakBytes,
        cachedFrames: Number(document.querySelector(".hero-sequence").dataset.decodedFrames),
      }));
      assert.ok(memory.cachedFrames <= (label === "desktop" ? 8 : 12));
      await page.locator(".hero-journey").evaluate(el => scrollTo(0, scrollY + el.getBoundingClientRect().bottom + 200));
      await page.waitForFunction(() => document.querySelector(".hero-sequence").dataset.decodedFrames === "1");
      const offscreen = await page.evaluate(() => window.heroProfile.currentBytes);
      assert.deepEqual(errors, []);
      reports.push({ label, cold, reverse, warm, coldBytes, warmBytes, memory, offscreen,
        jsHeapAtStartBytes: initial.JSHeapUsedSize, jsHeapAfterSessionBytes: final.JSHeapUsedSize });
      console.log(JSON.stringify(reports.at(-1)));
    } finally {
      await context.close();
    }
  }

  const reduced = await browser.newPage({ ...desktop, reducedMotion: "reduce" });
  const reducedRequests = [];
  reduced.on("request", request => {
    if (request.url().includes("/hero-frames/")) reducedRequests.push(request.url());
  });
  await reduced.goto(url + "/#discovery", { waitUntil: "networkidle" });
  assert.equal(await reduced.locator(selector).getAttribute("data-frame"), null);
  assert.ok(await reduced.locator(".hero-discovery").isVisible());
  assert.deepEqual(reducedRequests, []);
  await reduced.close();

  const delayed = await browser.newPage(desktop);
  let unblock;
  let frameRequested = false;
  const gate = new Promise(resolve => { unblock = resolve; });
  await delayed.route("**/hero-frames/frame-0078.webp", async route => {
    frameRequested = true;
    await gate;
    await route.continue();
  });
  try {
    await delayed.goto(url);
    await waitFrame(delayed, 0);
    const firstPixels = await readPixels(delayed);
    assert.notEqual(firstPixels, 0);
    await scrollFrame(delayed, 78);
    await delayed.waitForFunction(() => document.querySelector(".hero-sequence").dataset.targetFrame === "78");
    assert.ok(frameRequested);
    assert.notEqual(await delayed.locator(selector).getAttribute("data-frame"), "78");
    assert.ok(await delayed.locator(selector).isVisible());
    assert.notEqual(await readPixels(delayed), 0);
    networkChecks.heldFrameWhileTargetDelayed = Number(await delayed.locator(selector).getAttribute("data-frame"));
    unblock();
    await waitFrame(delayed, 78);
  } finally {
    unblock();
    await delayed.close();
  }

  const throttled = await browser.newPage(devices["Pixel 7"]);
  try {
    const cdp = await throttled.context().newCDPSession(throttled);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false, latency: 60, downloadThroughput: 4_000_000 / 8, uploadThroughput: 1_000_000 / 8,
    });
    const start = performance.now();
    await throttled.goto(url, { waitUntil: "domcontentloaded" });
    await waitFrame(throttled, 0);
    networkChecks.throttledMobileStartMs = performance.now() - start;
    const jump = performance.now();
    await scrollFrame(throttled, 78);
    await waitFrame(throttled, 78);
    networkChecks.throttledMobileJumpToFrame78Ms = performance.now() - jump;
  } finally {
    await throttled.close();
  }

  const failure = await browser.newPage(desktop);
  await failure.route("**/hero-frames/**", route => route.abort("failed"));
  await failure.goto(url);
  await failure.locator("#hero[data-hero-fallback]").waitFor();
  assert.ok(await failure.locator(".hero-discovery").isVisible());
  assert.ok(await failure.locator(".hero-portal").isVisible());
  await failure.close();
} finally {
  await browser.close();
}

if (runWebKit) {
  const safariEngine = await webkit.launch();
  try {
    const mobile = await safariEngine.newPage(devices["iPhone 13"]);
    await mobile.goto(url);
    await waitFrame(mobile, 0);
    for (const frame of [36, 78, 124, 78, 0]) {
      await scrollFrame(mobile, frame);
      await waitFrame(mobile, frame);
    }
    console.log("WebKit iPhone emulation passed the portal and reverse checks.");
  } finally {
    await safariEngine.close();
  }
}

console.log(JSON.stringify(networkChecks));
await writeFile(path.join(out, "hero-profile.json"), JSON.stringify({ reports, networkChecks, webkit: runWebKit }, null, 2));
