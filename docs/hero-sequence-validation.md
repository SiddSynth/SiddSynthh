# Cinematic hero restoration

The optimization branch uses all 143 original source frames. A single GSAP ScrollTrigger timeline maps the native scroll position to frame 0 through frame 142. The stage remains pinned for 270% of the small viewport height. The playhead uses a 0.32-second scrub. [GSAP image sequence reference](https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub/)

The Intro begins fading at 15%. The portal crossing and clouds play without text over the middle of the journey. Discovery starts revealing at 65% and is fully visible by 85%, as the source settles into the mountains. The text uses the frame actually drawn, including when a frame arrives late or the scroll reverses.

## Loading and memory

- The existing portal poster displays while the first bitmap loads. During a missed frame request, the renderer keeps the last successfully displayed image on screen. The landscape still is available in the static layout for reduced motion, failed loading, or JavaScript disabled.
- Desktop uses 1600 × 900 frames. Touch and narrow viewports use the same 143 frames at 960 × 540. The full set is 13.51 MB and the compact set is 5.30 MB. Those figures are asset totals. The loader requests the nearby frames as needed.
- The loader prioritizes the playhead and its direction, limits concurrency, cancels stale requests, and releases decoded bitmaps on eviction. Cache limits are eight desktop frames and twelve compact frames. Offscreen work stops and the last displayed frame is retained for return navigation.
- Ambient particles pause while the playhead is actively scrubbing. The hero CTA, resume button, typography, overlays, and chapter copy use the existing design.

## Production measurements

Measured on a Windows local production build in headless Edge. Desktop was 1440 × 900. Mobile used Playwright’s Pixel 7 profile. Each run started in a fresh browser context, scrubbed forward over 6.5 seconds, reversed over 6.5 seconds, then scrubbed forward again over 2.2 seconds. The draw counts exclude the initial frame. The fast-sweep settle time is measured from the final scroll update to the final image draw.

| Metric | Desktop | Emulated mobile |
| --- | ---: | ---: |
| Cold forward frame changes out of 142 | 142 | 142 |
| Warm reverse frame changes out of 142 | 142 | 142 |
| Warm rapid forward frame changes out of 142 | 132 | 132 |
| Animation callback interval p95, cold / rapid | 17.0 / 16.9 ms | 17.0 / 17.0 ms |
| Displayed-image interval p95, cold / rapid | 51.0 / 17.4 ms | 50.7 / 17.5 ms |
| Rapid sweep final-frame settle time | 99.9 ms | 82.5 ms |
| Main-thread task time across the 2.2-second sweep and settlement | 596 ms | 409 ms |
| Browser long tasks in the three measured sweeps | 0 | 0 |
| Frame payload on the cold sweep | 13.51 MB | 5.30 MB |
| Additional transferred frame payload in both warm sweeps | 0 B | 0 B |
| Retained decoded frames and surface size | 8 / 43.9 MiB | 12 / 23.7 MiB |
| Peak decoded bitmap surface size, including incoming decode | 49.4 MiB | 25.7 MiB |
| Decoded bitmap surface after leaving the hero | 5.5 MiB | 2.0 MiB |
| Chromium JS heap snapshots, start / end of session | 4.6 / 6.5 MiB | 4.6 / 8.2 MiB |

The callback intervals measure browser scheduling. Displayed-image intervals measure how often the canvas source frame changed at the stated scroll speed. Decoded surface sizes are calculated from the dimensions of bitmaps observed at creation and release. They exclude the canvas backing store and browser or GPU overhead.

On a separate cold Pixel 7 run with 4 Mbps downstream and 60 ms latency, frame 0 was drawn 1.70 seconds after navigation started. A direct scroll to frame 78 settled in 218 ms. When the exact frame-78 response was deliberately delayed, frame 77 remained visibly drawn until frame 78 arrived.

## Validation and limitations

The production build, ESLint, seven focused browser scenarios, and 31 chapter-audit assertions passed. The tests covered:

- Slow forward and reverse sweeps, a rapid sweep, repeated reversals, and stopping inside the portal. Frame 78 stopped drawing when idle and produced the same sampled pixel hash after repeated direction changes.
- Desktop mouse wheel and keyboard navigation, the hero Work link, direct Discovery links, Back, and the transition out of the pinned stage.
- Pixel 7 touch input and resizing in Chromium. WebKit with an iPhone 13 viewport reached the requested portal and Discovery frames and returned to frame 0.
- Reduced motion, a live preference change, JavaScript disabled, and a simulated asset-loading failure. Discovery stayed accessible in each static path.
- Cold and warm frame delivery, a deliberately delayed frame, and bounded live decoded memory. The tested warm sweeps reused compressed frame responses from cache.

Remaining limits are physical phone rendering and touchpad feel, GPU memory, and production network variability. Rapid input can advance past intermediate source frames, especially on a cold connection. The canvas holds the last available frame until it can draw the requested one. The Next.js version remains 16.4.3, and the pre-existing build advisory still applies. [Next.js advisory](https://github.com/advisories/GHSA-7qx7-33qx-rqx2)

The restoration is local on `codex/portfolio-performance`. It was tested on localhost and was not deployed.

## Changed files

- `portfolio-app/src/components/HeroChapter.tsx`, `heroFrameSequence.ts`, `AmbientBackground.tsx`, and `portfolio-app/src/app/globals.css` implement the stage and scroll behavior.
- `portfolio-app/public/hero-frames/` contains the supplied sequence at its documented path and the downsized sequence in `compact/`.
- `portfolio-app/package.json` and `package-lock.json` restore GSAP 3.15.0.
- `portfolio-app/e2e-playwright-audit.mjs`, `e2e-playwright-performance-checks.mjs`, and `profile-hero-sequence.mjs` verify the sequence and existing chapter behavior.

## Reproduce

From `portfolio-app`, build with `npm run build` and start the production server with `npm run start`. The scripts use its localhost URL or the `PORTFOLIO_URL` environment variable.

```powershell
node e2e-playwright-performance-checks.mjs
node e2e-playwright-audit.mjs
npx playwright install webkit
$env:PORTFOLIO_WEBKIT = '1'
node profile-hero-sequence.mjs
```

The profiler writes `hero-profile.json` and screenshots to `PORTFOLIO_ARTIFACTS` or `test-audit`.
