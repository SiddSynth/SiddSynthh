import { chromium, devices } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const [url = "http://localhost:3000", out = "test-audit", label = "profile"] = process.argv.slice(2);
const runs = Number(process.env.PORTFOLIO_RUNS ?? 3);
const throttle = process.env.PORTFOLIO_THROTTLE === "1";
const channel = process.env.PORTFOLIO_BROWSER ?? "msedge";

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel, headless: true });
const results = [];

function observePerformance() {
  const audit = { lcp: 0, cls: 0, events: [], tasks: [], seeks: 0, seekMs: [] };
  window.audit = audit;
  for (const type of ["largest-contentful-paint", "layout-shift", "longtask", "event"]) {
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (type === "largest-contentful-paint") audit.lcp = entry.startTime;
        if (type === "layout-shift" && !entry.hadRecentInput) audit.cls += entry.value;
        if (type === "longtask") audit.tasks.push({ start: entry.startTime, duration: entry.duration });
        if (type === "event" && entry.interactionId) audit.events.push({
          id: entry.interactionId,
          duration: entry.duration,
        });
      }
    }).observe({ type, buffered: true, durationThreshold: 16 });
  }
  let since = 0;
  addEventListener("seeking", () => {
    audit.seeks++;
    since = performance.now();
  }, true);
  addEventListener("seeked", () => audit.seekMs.push(performance.now() - since), true);
}

async function captureTrace(cdp, filename) {
  const completed = new Promise(resolve => cdp.once("Tracing.tracingComplete", resolve));
  await cdp.send("Tracing.end");
  const { stream } = await completed;
  const parts = [];
  while (true) {
    const row = await cdp.send("IO.read", { handle: stream });
    parts.push(row.data);
    if (row.eof) break;
  }
  await cdp.send("IO.close", { handle: stream });
  const raw = parts.join("");
  await writeFile(path.join(out, filename), raw);
  const events = JSON.parse(raw).traceEvents;
  const summary = Object.fromEntries(["Paint", "RasterTask", "Layout", "DrawFrame", "DroppedFrame"].map(name => {
    const matching = events.filter(event => event.name === name && event.ph !== "E");
    return [name, {
      count: matching.length,
      ms: matching.reduce((sum, event) => sum + (event.dur || 0) / 1000, 0),
    }];
  }));
  const snapshots = events.filter(event => event.name === "LayerTreeHostImpl:snapshot" && event.args?.snapshot?.active_tiles?.length)
    .map(event => event.args.snapshot);
  const median = values => {
    values.sort((a, b) => a - b);
    const middle = Math.floor(values.length / 2);
    return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
  };
  summary.compositor = {
    sampleCount: snapshots.length,
    medianTiledLayers: median(snapshots.map(snapshot => new Set(snapshot.active_tiles.map(tile => tile.layer_id)).size)),
    medianTileBytes: median(snapshots.map(snapshot => snapshot.active_tiles.reduce((sum, tile) => sum + (tile.gpu_memory_usage ?? 0), 0))),
  };
  summary.layoutWithScriptStack = events.filter(event => event.name === "Layout" && event.args?.beginData?.stackTrace?.length).length;
  return summary;
}

function sweep({ start, end }) {
  return new Promise(resolve => {
    const times = [];
    let last = 0;
    let first = 0;
    const { seeks, seekMs, tasks } = window.audit;
    const seekCount = seekMs.length;
    const taskCount = tasks.length;
    const tick = now => {
      if (!first) first = now;
      if (last) times.push(now - last);
      last = now;
      const progress = (now - first) / 2400;
      window.scrollTo(0, start + (end - start) * (progress <= 0.5 ? 2 * progress : Math.max(0, 2 - 2 * progress)));
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => resolve({
          times,
          seeks: window.audit.seeks - seeks,
          seekMs: seekMs.slice(seekCount),
          long: tasks.slice(taskCount),
        }), 400);
      }
    };
    requestAnimationFrame(tick);
  });
}

async function profile(mobile, run) {
  const context = await browser.newContext(mobile
    ? devices["Pixel 7"]
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const network = new Map();
    const paints = ["LayoutCount", "LayoutDuration", "RecalcStyleCount", "RecalcStyleDuration", "TaskDuration"];
    await cdp.send("Performance.enable");
    await cdp.send("Network.enable");
    cdp.on("Network.responseReceived", event => network.set(event.requestId, { url: event.response.url, bytes: 0 }));
    cdp.on("Network.dataReceived", event => {
      const asset = network.get(event.requestId);
      if (asset) asset.bytes += event.dataLength;
    });
    if (throttle) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false, latency: 40, downloadThroughput: 4_000_000 / 8,
        uploadThroughput: 2_000_000 / 8, connectionType: "cellular4g",
      });
    }

    await page.addInitScript(observePerformance);
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(1300);
    const initialMedia = [...network.values()].filter(asset => /\.(mp3|mp4)(\?|$)/.test(asset.url));
    const load = await page.evaluate(() => ({
      lcp: window.audit.lcp,
      cls: window.audit.cls,
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    if (run === 0 && !throttle) {
      await page.screenshot({ path: path.join(out, `${label}-${mobile ? "mobile" : "desktop"}.png`) });
    }

    const stages = [];
    if (!throttle) {
      for (const phase of ["hero", "general"]) {
        const range = await page.evaluate(kind => {
          const work = document.getElementById("work").getBoundingClientRect().top + scrollY;
          return kind === "hero"
            ? { start: 0, end: work - innerHeight * 1.07 }
            : { start: work, end: document.documentElement.scrollHeight - innerHeight };
        }, phase);
        await page.evaluate(y => window.scrollTo(0, y), range.start);
        await page.waitForTimeout(450);
        const before = await cdp.send("Performance.getMetrics");
        const traceEnabled = !mobile && run === 0;
        if (traceEnabled) {
          await cdp.send("Tracing.start", {
            categories: "devtools.timeline,disabled-by-default-devtools.timeline.stack,disabled-by-default-devtools.timeline.frame,disabled-by-default-cc.debug",
            transferMode: "ReturnAsStream",
          });
        }
        const sample = await page.evaluate(sweep, range);
        const after = await cdp.send("Performance.getMetrics");
        const value = (report, key) => report.metrics.find(metric => metric.name === key)?.value ?? 0;
        const delta = Object.fromEntries(paints.map(key => [key, value(after, key) - value(before, key)]));
        const trace = traceEnabled ? await captureTrace(cdp, `${label}-${phase}-trace.json`) : undefined;
        stages.push({ phase, ...sample, ...delta, trace });
      }
    }

    for (const project of [/QueryMate/, /Agentic RAG/]) {
      const tab = page.getByRole("button", { name: project }).first();
      await tab.scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
      await tab.click();
      await page.waitForTimeout(350);
    }
    const interactions = await page.evaluate(() => window.audit.events);
    return { mobile, run, throttle, load, initialMedia, stages, interactions, errors };
  } finally {
    await context.close();
  }
}

try {
  for (const mobile of [false, true]) {
    for (let run = 0; run < runs; run++) {
      results.push(await profile(mobile, run));
    }
  }
} finally {
  await browser.close();
}
await writeFile(path.join(out, `${label}.json`), JSON.stringify({
  browser: browser.version(), channel, url, results,
}, null, 2));
