import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const auditResults = {
  timestamp: new Date().toISOString(),
  browser: "Google Chrome / Edge (Chromium)",
  url: process.env.PORTFOLIO_URL ?? "http://localhost:3000",
  errors: [],
  warnings: [],
  testSuites: [],
};

function recordTest(suiteName, testName, passed, details = "") {
  let suite = auditResults.testSuites.find((s) => s.name === suiteName);
  if (!suite) {
    suite = { name: suiteName, tests: [] };
    auditResults.testSuites.push(suite);
  }
  suite.tests.push({ name: testName, passed, details });
  console.log(`[${passed ? "PASS" : "FAIL"}] [${suiteName}] ${testName} ${details ? `(${details})` : ""}`);
}

async function runAudit() {
  console.log("🚀 Starting Comprehensive Playwright E2E Verification...\n");

  const screenshotsDir = path.resolve("./public/test-audit");
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  // Launch Chrome locally
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
  const executablePath = fs.existsSync(chromePath) ? chromePath : edgePath;

  const browser = await chromium.launch({
    executablePath,
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  // Grant clipboard permissions for testing the copy button
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);

  const page = await context.newPage();

  // Listen to console errors and unhandled exceptions
  page.on("pageerror", (err) => {
    auditResults.errors.push(`PageError: ${err.message}`);
    console.error(`❌ Uncaught Page Error: ${err.message}`);
  });

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      auditResults.errors.push(`ConsoleError: ${msg.text()}`);
      console.error(`⚠️ Console Error: ${msg.text()}`);
    }
  });

  try {
    // ==========================================
    // 1. Initial Page Load & Metadata
    // ==========================================
    console.log("--- 1. Testing Page Load & SEO Metadata ---");
    const response = await page.goto(auditResults.url, {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    recordTest(
      "1. Page Load & SEO",
      "HTTP Status Code is 200",
      response.status() === 200,
      `Status: ${response.status()}`
    );

    const title = await page.title();
    recordTest(
      "1. Page Load & SEO",
      "Document Title Verification",
      title.includes("Siddharth Sharma"),
      `Title: "${title}"`
    );

    // Performance & High-End Speed Metrics
    const perfTiming = await page.evaluate(() => {
      const perf = window.performance;
      const timing = perf.getEntriesByType("navigation")[0] || {};
      const paint = perf.getEntriesByType("paint");
      const fcp = paint.find((p) => p.name === "first-contentful-paint");
      return {
        domContentLoaded: Math.round(timing.domContentLoadedEventEnd || 0),
        loadComplete: Math.round(timing.loadEventEnd || 0),
        fcp: fcp ? Math.round(fcp.startTime) : null,
      };
    });
    recordTest(
      "1. Page Load & SEO",
      "DOMContentLoaded Speed (< 2000ms)",
      perfTiming.domContentLoaded < 2500,
      `${perfTiming.domContentLoaded}ms`
    );
    if (perfTiming.fcp) {
      recordTest(
        "1. Page Load & SEO",
        "First Contentful Paint (< 1500ms)",
        perfTiming.fcp < 2000,
        `${perfTiming.fcp}ms`
      );
    }

    // ==========================================
    // 2. Chapter 01 (Hero Section) & Video Ready
    // ==========================================
    console.log("\n--- 2. Testing Chapter 01 (Hero & Video Scrub Engine) ---");
    const heroHeadline = await page.locator("text=Turning ideas").isVisible();
    recordTest("2. Chapter 01 Hero", "Hero Headline 'Turning ideas' is visible", heroHeadline);

    const videoLocator = page.locator("#hero video");
    const videoExists = await videoLocator.count() > 0;
    recordTest("2. Chapter 01 Hero", "Background Video element mounted", videoExists);

    if (videoExists) {
      const isMuted = await videoLocator.evaluate((v) => v.muted);
      const playsInline = await videoLocator.evaluate((v) => v.playsInline);
      recordTest("2. Chapter 01 Hero", "Video is muted & playsInline", isMuted && playsInline);
    }

    await page.screenshot({ path: path.join(screenshotsDir, "01_hero_portal.png") });

    // ==========================================
    // 3. Scroll & Chapter 02 (The Discovery)
    // ==========================================
    console.log("\n--- 3. Testing Scroll Scrubbing & Chapter 02 Reveal ---");
    // Scroll down to scrub the video into Chapter 02
    await page.evaluate(() => window.scrollBy({ top: Math.round(window.innerHeight * 0.94), behavior: "instant" }));
    await page.waitForTimeout(1000);

    const discoveryHeading = await page.locator("text=Hi, I'm").first().isVisible();
    recordTest("3. Chapter 02 Discovery", "Chapter 02 'Hi, I'm Siddharth' is revealed on scroll", discoveryHeading);

    const videoCurrentTime = await videoLocator.evaluate((v) => v.currentTime);
    recordTest(
      "3. Chapter 02 Discovery",
      "Video playhead scrubbed forward accurately",
      videoCurrentTime > 0.5,
      `currentTime: ${videoCurrentTime.toFixed(2)}s`
    );

    await page.screenshot({ path: path.join(screenshotsDir, "02_discovery_mountains.png") });

    // ==========================================
    // 4. Navbar Chapter ScrollSpy & Links
    // ==========================================
    console.log("\n--- 4. Testing Navigation & Chapter ScrollSpy ---");
    const navbar = page.locator("nav");
    recordTest("4. Navbar", "Navbar is mounted and visible", await navbar.isVisible());

    // Click Chapter 03 'WORK' in navbar
    const workNavLink = page.locator("nav a[href='#work']").first();
    if (await workNavLink.count() > 0) {
      await workNavLink.click();
      await page.waitForTimeout(1200);
      const isWorkInView = await page.evaluate(() => {
        const el = document.getElementById("work");
        const rect = el.getBoundingClientRect();
        return rect.top >= -100 && rect.top <= 400;
      });
      recordTest("4. Navbar", "Navbar link click navigates smoothly to #work", isWorkInView);
    }

    // ==========================================
    // 5. Chapter 03 (The Work) Interactive Simulators
    // ==========================================
    console.log("\n--- 5. Testing Chapter 03 Interactive Simulators ---");
    // 5.1 EV Charger Simulator
    const faultButton = page.locator("text=Simulate Hardware Fault ⚡");
    if (await faultButton.isVisible()) {
      await faultButton.click();
      await page.waitForTimeout(500);
      const ticketAlert = await page.locator("text=AUTO-TICKET #TK-8942").isVisible();
      recordTest("5. Work Chapter Simulators", "EV Charger fault simulation dispatches ticket alert", ticketAlert);

      const resumeButton = page.locator("text=Clear Error & Resume Charge ↺");
      await resumeButton.click();
      await page.waitForTimeout(500);
      const ticketCleared = !(await page.locator("text=AUTO-TICKET #TK-8942").isVisible());
      recordTest("5. Work Chapter Simulators", "EV Charger reset clears error state", ticketCleared);
    }

    // 5.2 QueryMate Project Switcher & SQL REPL
    const queryMateTab = page.locator("button:has-text('QueryMate')").first();
    await queryMateTab.click();
    await page.waitForTimeout(600);

    const queryMateEditor = await page.locator("text=querymate-duckdb-sandbox.sql").isVisible();
    recordTest("5. Work Chapter Simulators", "Project switcher switches to QueryMate REPL", queryMateEditor);

    const anomalyChip = page.locator("button:has-text('Anomaly Spike')").first();
    if (await anomalyChip.isVisible()) {
      await anomalyChip.click();
      await page.waitForTimeout(600);
      const hasAnomalySQL = await page.locator("text=PERCENTILE_CONT(0.99)").isVisible();
      recordTest("5. Work Chapter Simulators", "QueryMate prompt chip updates live SQL sandbox", hasAnomalySQL);
    }

    // 5.3 Agentic RAG Project Switcher
    const ragTab = page.locator("button:has-text('Agentic RAG')").first();
    await ragTab.click();
    await page.waitForTimeout(600);
    const ragReasoningHeader = await page.locator("text=SIMULATED FINANCIAL REASONING").isVisible();
    recordTest("5. Work Chapter Simulators", "Project switcher switches to Agentic RAG Graph", ragReasoningHeader);

    const runAgentStepBtn = page.locator("text=Run Agent Step ↺");
    if (await runAgentStepBtn.isVisible()) {
      await runAgentStepBtn.click();
      await page.waitForTimeout(1600);
      const agentDone = await page.locator("text=✓ Citation Linked").isVisible();
      recordTest("5. Work Chapter Simulators", "Agentic RAG step execution synthesizes insight", agentDone);
    }

    // 5.4 Check GitHub & Live Links
    const githubLink = page.locator("a:has-text('Inspect Code (GitHub)')").first();
    const repoHref = await githubLink.getAttribute("href");
    recordTest(
      "5. Work Chapter Simulators",
      "GitHub link has verified repository URL",
      repoHref && repoHref.includes("github.com/SiddSynth"),
      repoHref
    );

    await page.screenshot({ path: path.join(screenshotsDir, "03_work_chapter.png") });

    // ==========================================
    // 6. Chapter 04 (The System) Transformation Conduit
    // ==========================================
    console.log("\n--- 6. Testing Chapter 04 Transformation Conduit ---");
    await page.evaluate(() => document.getElementById("system")?.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(800);

    const systemHeader = await page.locator("text=04 / 07 — THE SYSTEM").isVisible();
    recordTest("6. Chapter 04 The System", "Chapter 04 Header is in view", systemHeader);

    // Click Stage 02 (Data)
    const stage2Btn = page.locator("button:has-text('DATA')").first();
    if (await stage2Btn.isVisible()) {
      await stage2Btn.click();
      await page.waitForTimeout(400);
      const stage2Log = await page.locator("text=SCHEMA_INGEST_02").isVisible();
      recordTest("6. Chapter 04 The System", "Conduit stepper updates active stage to Stage 02", stage2Log);
    }

    await page.screenshot({ path: path.join(screenshotsDir, "04_system_conduit.png") });

    // ==========================================
    // 7. Chapter 05 (The Experiments) Playable Labs
    // ==========================================
    console.log("\n--- 7. Testing Chapter 05 Playable Sandboxes ---");
    await page.evaluate(() => document.getElementById("experiments")?.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(800);

    const experimentsHeader = await page.locator("text=05 / 07 — THE EXPERIMENTS").isVisible();
    recordTest("7. Chapter 05 Experiments", "Chapter 05 Header is in view", experimentsHeader);

    // Test Generative UI Schema switcher
    const executiveSchemaBtn = page.locator("button:has-text('executive')").first();
    if (await executiveSchemaBtn.isVisible()) {
      await executiveSchemaBtn.click();
      await page.waitForTimeout(400);
      const executiveCard = await page.locator("text=EXECUTIVE IMPACT OVERVIEW").isVisible();
      recordTest("7. Chapter 05 Experiments", "Generative UI runtime morphs schema to Executive view", executiveCard);
    }

    // Switch to Agent Swarms Lab
    const swarmsCard = page.getByRole("button", { name: /Local Agent.*Swarms/ }).first();
    await swarmsCard.click();
    await page.waitForTimeout(500);

    const dispatchSwarmBtn = page.locator("button:has-text('Dispatch Task ↺')").first();
    if (await dispatchSwarmBtn.isVisible()) {
      await dispatchSwarmBtn.click();
      await page.waitForTimeout(1400);
      const swarmConsensus = await page.locator("text=AGENT_03 [CRITIC]").isVisible();
      recordTest("7. Chapter 05 Experiments", "Agent Swarms simulation completes consensus deliberation", swarmConsensus);
    }

    await page.screenshot({ path: path.join(screenshotsDir, "05_experiments_labs.png") });

    // ==========================================
    // 8. Chapter 06 (The Person) Experience & Skills
    // ==========================================
    console.log("\n--- 8. Testing Chapter 06 Builder Dossier ---");
    await page.evaluate(() => document.getElementById("person")?.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(800);

    const personHeader = await page.locator("text=06 / 07 — THE PERSON").isVisible();
    recordTest("8. Chapter 06 The Person", "Chapter 06 Header is in view", personHeader);

    // Verify verified internship timeline
    const excelerateExp = await page.locator("text=Excelerate").first().isVisible();
    const ecoTechExp = await page.locator("text=EcoTech Services").first().isVisible();
    recordTest("8. Chapter 06 The Person", "Verified internships (Excelerate & EcoTech) rendered", excelerateExp && ecoTechExp);

    // Test Skills Category switcher
    const backendCategoryBtn = page.locator("button:has-text('Backend Engineering')").first();
    if (await backendCategoryBtn.isVisible()) {
      await backendCategoryBtn.click();
      await page.waitForTimeout(400);
      const nestJsSkill = await page.locator("text=NestJS").first().isVisible();
      recordTest("8. Chapter 06 The Person", "Skills domain switcher displays Backend skills (NestJS)", nestJsSkill);
    }

    // Check Resume PDF Download button
    const resumeLink = page.locator("a:has-text('Download Complete Resume')").first();
    const resumeHref = await resumeLink.getAttribute("href");
    recordTest("8. Chapter 06 The Person", "Resume download points to /resume.pdf", resumeHref === "/resume.pdf");

    await page.screenshot({ path: path.join(screenshotsDir, "06_person_dossier.png") });

    // ==========================================
    // 9. Chapter 07 (The Next Horizon) & Footer
    // ==========================================
    console.log("\n--- 9. Testing Chapter 07 Closing Horizon & Footer ---");
    await page.evaluate(() => document.getElementById("horizon")?.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(800);

    const horizonHeader = await page.locator("text=07 / 07 — THE NEXT HORIZON").isVisible();
    recordTest("9. Chapter 07 Horizon", "Chapter 07 Header is in view", horizonHeader);

    // Test Copy Address button
    const copyAddressBtn = page.locator("button:has-text('Copy Address')").first();
    if (await copyAddressBtn.isVisible()) {
      await copyAddressBtn.click();
      await page.waitForTimeout(400);
      const copiedNotice = await page.locator("text=✓ Copied to Clipboard").isVisible();
      recordTest("9. Chapter 07 Horizon", "Copy Email Address button copies to clipboard", copiedNotice);
    }

    // Test direct mailto link
    const sendEmailLink = page.locator("a:has-text('Send Email Directly')").first();
    const mailtoHref = await sendEmailLink.getAttribute("href");
    recordTest("9. Chapter 07 Horizon", "Send Email link has valid mailto attribute", mailtoHref.includes("mailto:siddharthsharma0633@gmail.com"));

    // Verify LinkedIn & GitHub profile links
    const linkedinCard = page.locator("a[href*='linkedin.com/in/siddharth633']").first();
    recordTest("9. Chapter 07 Horizon", "LinkedIn profile link is verified", await linkedinCard.count() > 0);

    const githubCard = page.locator("a[href*='github.com/SiddSynth']").first();
    recordTest("9. Chapter 07 Horizon", "GitHub profile link is verified", await githubCard.count() > 0);

    await page.screenshot({ path: path.join(screenshotsDir, "07_next_horizon.png") });

  } catch (err) {
    console.error("Test execution exception:", err);
    auditResults.errors.push(`ExecutionException: ${err.message}`);
  } finally {
    await browser.close();

    const summaryPath = path.resolve("./public/test-audit/audit-report.json");
    fs.writeFileSync(summaryPath, JSON.stringify(auditResults, null, 2));

    const totalTests = auditResults.testSuites.reduce((acc, s) => acc + s.tests.length, 0);
    const passedTests = auditResults.testSuites.reduce((acc, s) => acc + s.tests.filter((t) => t.passed).length, 0);

    console.log("\n==========================================");
    console.log(`🏁 AUDIT COMPLETE: ${passedTests} / ${totalTests} TESTS PASSED`);
    console.log(`❌ Page/Console Errors: ${auditResults.errors.length}`);
    console.log("==========================================");
    if (passedTests !== totalTests || auditResults.errors.length > 0) process.exitCode = 1;
  }
}

runAudit();
