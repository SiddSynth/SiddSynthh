# Infinite Horizon performance report

The optimization branch is `codex/portfolio-performance`. The baseline is `af3e976`. Both were tested as Next.js production builds on localhost. The public Vercel site was used to check the existing design and portfolio content. The branch was never deployed.

## Test conditions

Playwright 1.65 and headless Edge 158.0.4370.45 ran on Windows with a Ryzen 5 7235HS and RTX 3050 Laptop GPU. Each build used three fresh browser contexts at 1440 × 900 and three with Playwright’s Pixel 7 preset. The browser cache started fresh for every run. The Next.js image cache could warm between runs. Each scroll sweep went forward and back in 2.4 seconds, with separate ranges for the hero and Chapters 03–07. Cumulative task time includes the 400 ms settling window. The first desktop repetition captured a DevTools trace. A separate load and interaction pass used 4× CPU throttling, 4 Mbps down, 2 Mbps up, and 40 ms added latency. The benchmark preceded a final correction to the project-count label. The browser checks and detail screenshots use the corrected build.

## Desktop hero scrubbing

| Metric | Before | After |
| --- | ---: | ---: |
| Median main-thread task time per sweep | 1,786 ms | 711 ms |
| Animation callback interval, p95 / p99 | 13.8 / 27.8 ms | 7.1 / 7.3 ms |
| Median seeks per forward-and-reverse sweep | 178 | 54 |
| Seek-to-settle duration, p95 | 17.7 ms | 9.2 ms |
| Script-attributed layouts in the traced run | 19 | 6 |
| Renderer paint time in the traced run | 121 ms | 171 ms |
| Dropped-frame markers in the traced run | 263 | 17 |
| Median layers with active raster tiles in the traced run | 15 | 3 |
| Median active tile memory in the traced run | 13.06 MiB | 8.62 MiB |

Playhead writes fell by 70% and cumulative task time fell by 60%. The baseline's paint count and duration depend on how many frames reached paint, so the higher hero paint time is listed alongside the frame markers. Across all three desktop sweeps, intervals over 16.7 ms fell from 11 to 9.

## General page scrolling

| Metric | Before | After |
| --- | ---: | ---: |
| Median desktop main-thread task time | 1,532 ms | 730 ms |
| Desktop animation callback interval, p95 / p99 | 13.9 / 14.1 ms | 7.1 / 7.1 ms |
| Median desktop layout passes | 14 | 28 |
| Desktop script-attributed layouts in the traced run | 15 | 12 |
| Desktop paint time in the traced run | 323 ms | 205 ms |
| Desktop dropped-frame markers in the traced run | 161 | 49 |
| Median desktop layers with active raster tiles in the traced run | 17 | 5 |
| Median desktop active tile memory in the traced run | 44.44 MiB | 44.56 MiB |
| Median emulated-mobile main-thread task time | 1,122 ms | 232 ms |

The compositor trace initially showed higher general-scroll paint time in the first optimization pass. The final build consolidates the gradients and uses paint containment on decorative backgrounds, which preserves section geometry while allowing offscreen decorations to be skipped. Total layout passes increased as backgrounds became relevant, while script-attributed layouts and cumulative task time went down. There were no entries over 50 ms from the Long Tasks API during the paired scroll sweeps. Dropped-frame markers varied between traced runs on this host, so the trace counts describe the sampled runs. Animation callback intervals measure callback pacing.

## Media encoding and loading

| Metric | Before | After |
| --- | ---: | ---: |
| Hero MP4 asset size | 10,019,280 B | 8,287,843 B |
| Desktop media bytes during initial load sample, median | 13,337,552 B | 0 B |
| Mobile media bytes during initial load sample, median | 13,296,080 B | 0 B |
| Desktop unthrottled LCP, median | 440 ms | 280 ms |
| Emulated-mobile unthrottled LCP, median | 300 ms | 336 ms |
| Initial unthrottled layout-shift score | 0 | 0 |

Both encodes are 1920 × 1080 H.264 at 24 fps with two-frame GOPs. FFprobe found a B-frame reorder buffer in the baseline and none in the new encode. The Fast Start encode uses CRF 24 and is 17% smaller. FFmpeg measured an aggregate SSIM of 0.9929 against the source. The 7,680,768-byte ambient track still plays on request, and the browser requested no audio before Play.

## Throttled load and interaction checks

| Metric | Before | After |
| --- | ---: | ---: |
| Median desktop LCP | 1,528 ms | 1,164 ms |
| Median emulated-mobile LCP | 1,272 ms | 1,096 ms |
| Slowest LCP across both viewports | 2,404 ms | 1,568 ms |
| Highest desktop layout-shift score | 0 | 0.0037 |
| Highest emulated-mobile layout-shift score | 0 | 0 |
| Slowest sampled desktop project interaction | 408 ms | 152 ms |
| Slowest sampled emulated-mobile project interaction | 168 ms | 144 ms |

The interaction pass used the Event Timing API for two project-tab selections in each run. The sampled interactions cleared 200 ms after optimization. The LCP and layout-shift samples also cleared the lab targets. Production field INP, field percentiles, actual presentation throughput at 60 Hz, and a Lighthouse score were outside these measurements.

## Root causes and fixes

| Baseline behavior | Change |
| --- | --- |
| GSAP pinned the hero over a 260vh scroll distance and kept a ticker callback attached to service seeks. Intro finished fading before Discovery began. | A native sticky scene uses 155vh of travel. Scroll position drives a single crossfade and a 24 fps video playhead quantized to source frames. The seek scheduler holds one request in flight and caps writes at 30 per second. CSS reserves the scroll geometry from first paint. |
| The page read section offsets on scroll. The Discovery offset was relative to the pinned content, so it could be marked active too early and its link could land at the wrong point. | Navigation reads document-space boundaries at setup and resize. It updates React when the active chapter or header state changes. A stable Discovery anchor works with native fragments and browser history. |
| An always-running canvas read document height each frame. The cursor ran its own permanent animation loop and animated the ring with width and height. Moving over Work also read a card rectangle and rendered a changing gradient through React. | Particles use cached dimensions, elapsed-time movement, and a 30 Hz draw budget. They stop after the hero, in hidden tabs, and when motion or pointer preferences disable them. The cursor uses transforms, schedules frames only while settling, and disappears on touch or reduced motion. The pointer-driven Work gradient was removed. |
| Every lower chapter animated a large blended background continuously. Blurs, glows, and a resizing fixed header added paint and compositing cost. | The mountain backgrounds use subtle scroll-linked transform parallax on supporting desktop browsers. The same stills are available in the fallback. The branch removes blend modes and large glow layers, consolidates the gradient overlays, and limits paint to nearby decorative backgrounds. |
| EV telemetry ticked and rerendered Work while offscreen. QueryMate and financial reasoning shipped in the main page bundle. | EV telemetry owns its rendering and interval, pausing outside the viewport, while hidden, or in fault mode. QueryMate and financial reasoning load on selection. Switching projects preserves simulator state, and demo timers are cleared on unmount. |
| The page automatically fetched the audio and video and promoted the Work image ahead of the fold. | Sound creates its shared audio element on the first Play action. The hero prioritizes a responsive Next.js poster and requests the video on desktop scroll. The mobile, reduced-motion, and JavaScript-free paths display Intro and Discovery as separate still-image sections. |

Native scrolling was retained after the baseline. The findings pointed to work triggered by scroll, so the branch removed that work and kept the browser’s native wheel, keyboard, touch, fragment, and history behavior.

## Work and visual design

The site retains the seven chapters, mountain journey, editorial serif, and violet accents. The intro now offers **Explore My Work** and **View Resume**. Discovery brings forward Curious, Creative, Relentless, and Witty. Work adds AI Sentinel and Podcast OS with repository-verified descriptions and links. AI Sentinel also links to its public Drive demo. Simulators label sample telemetry and outputs, and the project facts omit timing and accuracy claims that this audit did not verify. [AI Sentinel repository](https://github.com/SiddSynth/AI-Sentinal) · [AI Sentinel demo](https://drive.google.com/file/d/1lhV2aC5osRzm2ORcVOYxeR_nVM6qbjfb/view?usp=sharing) · [Podcast OS repository](https://github.com/SiddSynth/Podcast-OS)

## Validation

The final production build and ESLint passed. Playwright passed seven focused browser scenarios and all 31 assertions in the existing chapter audit, with zero page or console errors in that audit.

- **Desktop scrolling.** Tested forward and reverse wheel input, rapid jumps, touchpad-like wheel bursts, media seek settlement, and the sticky handoff. A 1 px step beyond the sticky endpoint moved the scene 1 px.
- **Navigation and keyboard.** Tested all chapter links, the direct Discovery URL, Back, Enter, Page Down, Home, the Work action, and the resume PDF response.
- **Mobile and motion preferences.** Tested tap and touch swipe under Pixel 7 emulation, the chapter menu and Escape, Discovery without JavaScript, live reduced-motion changes, and page reflow down to 320 px. The desktop and emulated-mobile runs had zero document-level horizontal overflow.
- **Effects and interactions.** The desktop tests recorded 11–12 particle canvas clears in 500 ms and zero after leaving the hero. EV telemetry stayed idle offscreen and preserved its values on project switches. QueryMate, the financial reasoning demo, the System stepper, Experiments, contact copying, and opt-in sound were exercised.
- **External links.** The source repositories and public demo links returned successful responses. LinkedIn restricted the automated fetch. Its profile path was checked against the public profile index. [Siddharth Sharma on LinkedIn](https://in.linkedin.com/in/siddharth633)

## Remaining limitations

- The scroll sweep, trackpad-like deltas, and mobile touches were synthesized in Chromium. A physical touchpad, phone, Safari, and Firefox remain unverified.
- Fast desktop sweeps still produced some dropped-frame markers. The video uses 24 fps source frames, so the decoded image can update more slowly than the surrounding scroll and text. On slow connections, the scene shows the portal and landscape stills while the video becomes seekable.
- `npm audit --omit=dev` flags the existing Next.js 16.4.3 dependency. The comparison used the same framework version on both builds. [Next.js security advisory](https://github.com/advisories/GHSA-7qx7-33qx-rqx2)

## Files changed

| Area | Files |
| --- | --- |
| Hero and shared layout | `HeroChapter.tsx`, `globals.css`, `layout.tsx`, `page.tsx`, `public/videos/hero-transition.mp4` |
| Navigation and effects | `Navbar.tsx`, `AmbientBackground.tsx`, `CustomCursor.tsx`, `SoundToggle.tsx` |
| Content and interactive demos | `WorkChapter.tsx`, `SystemChapter.tsx`, `ExperimentsChapter.tsx`, `PersonChapter.tsx`, `NextHorizonChapter.tsx`, `EVTelemetryDemo.tsx`, `QueryMateDemo.tsx`, `FinancialReasoningDemo.tsx`, `portfolioData.ts` |
| Dependencies and verification | `package.json`, `package-lock.json`, `e2e-playwright-audit.mjs`, `e2e-playwright-performance-checks.mjs`, `profile-scroll.mjs` |

## Reproduce

From `portfolio-app`, run `npm ci` and `npm run build`, then start the build with `npm run start` in its own terminal. The scripts default to installed Microsoft Edge. Set `PORTFOLIO_URL` to the production server’s loopback URL for the browser checks.

```powershell
node e2e-playwright-performance-checks.mjs
node profile-scroll.mjs http://localhost:3000 test-audit local
$env:PORTFOLIO_THROTTLE = '1'
node profile-scroll.mjs http://localhost:3000 test-audit local-throttled
```

Run the profiler against a separately built checkout of the baseline for a new comparison. `PORTFOLIO_RUNS` defaults to three per viewport. `PORTFOLIO_BROWSER` can select a different Playwright Chromium channel for profiling. The profiler writes per-run JSON, desktop and mobile screenshots, and DevTools-compatible desktop traces.

## Screenshots

| View | Before | After |
| --- | --- | --- |
| Desktop hero | [Screenshot](performance/desktop-before.webp) | [Screenshot](performance/desktop-after.webp) |
| Mobile hero | [Screenshot](performance/mobile-before.webp) | [Screenshot](performance/mobile-after.webp) |
| Discovery | | [Screenshot](performance/discovery-after.webp) |
| Selected projects | | [Screenshot](performance/projects-after.webp) |
