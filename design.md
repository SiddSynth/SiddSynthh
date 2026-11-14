# DESIGN.MD — SIDDHARTH SHARMA PORTFOLIO DESIGN SYSTEM

---

## 1. Design Identity & Core Philosophy

### The Developer Persona
* **Energetic, Curious, Creative & Technical**: A modern software engineer who builds real, robust systems with high aesthetic sensibility.
* **Premium Yet Playful**: Clean, crisp, high-craft finish with delightful micro-interactions and tactile personality. 
* **Anti-Boring & Anti-Corporate**: 
  - Strictly avoid generic corporate templates, stiff enterprise layouts, and sterile monochrome minimalism.
  - Strictly avoid cheesy, excessive 80s neon or cyberpunk purple overload.
  - Avoid repeating identical 3-column card grids across sections. Every section must have its own architectural identity.
* **Strict Authenticity**:
  - Only real projects, verified features, and actual technical contributions.
  - Never fabricate metrics (e.g., "10M+ users served"), fake testimonials, or fictional enterprise client logos.

---

## 2. Color Palette & Design Tokens

A balanced foundation of deep obsidian charcoal and warm whites, elevated by disciplined, high-impact purple accents.

| Token | Name | Value | Purpose |
| :--- | :--- | :--- | :--- |
| `canvas-base` | **Obsidian Black** | `#09090B` | Root page background, deep contrast base |
| `canvas-surface` | **Dark Charcoal** | `#121217` | Card surfaces, modal drawers, elevated panels |
| `canvas-elevated` | **Charcoal Highlight** | `#1A1A22` | Hovered cards, active states, pill badges |
| `canvas-warm` | **Warm White** | `#FAF8F5` | High-contrast callouts, focal badges, light-theme elements |
| `text-primary` | **Crisp White** | `#F4F4F6` | Primary headlines, hero statements, active links |
| `text-secondary` | **Soft Ash** | `#A1A1B2` | Body copy, descriptions, section intros |
| `text-muted` | **Dark Silver** | `#6B6B7F` | Timestamps, metadata, labels, footer notes |
| `border-subtle` | **Hairline Charcoal** | `#272733` | Standard component borders, grid dividers |
| `border-hover` | **Brightened Border** | `#3D3D4E` | Hovered borders, active tab outlines |
| `accent-primary` | **Electric Violet** | `#8B5CF6` | Primary interaction triggers, focus rings, status indicators |
| `accent-glow` | **Amethyst Glow** | `rgba(139, 92, 246, 0.15)` | Subtle ambient backdrops, button glow, spotlight highlights |
| `accent-deep` | **Night Purple** | `#2E1065` | Tinted gradient origins, subtle badge backgrounds |
| `accent-soft` | **Lavender Highlight** | `#DDD6FE` | Pill badge text, highlighted keyword text in headers |

---

## 3. Typography Scale & Hierarchy

Typography must feel bold, editorial, and commanding, paired with high-legibility body text and technical monospace annotations.

### Font Families
* **Display / Headings**: Modern Geometric / Neo-Grotesque Sans (e.g., `Plus Jakarta Sans` or `Space Grotesk`) with tight tracking (`-0.03em`) and heavy weights (700 / 800).
* **Body / UI**: Clean neutral sans-serif (e.g., `Inter` or system sans) for effortless readability at 14px–16px.
* **Code / Technical Metadata**: Modern Monospace (e.g., `JetBrains Mono` or `Fira Code`) for stack tags, commit pills, telemetry numbers, and terminal labels.

### Typographic Hierarchy
| Role | Size (Desktop) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | 64px – 80px | 800 (ExtraBold) | 1.05 | `-0.04em` |
| **Section Title (H2)** | 36px – 48px | 700 (Bold) | 1.15 | `-0.03em` |
| **Feature Title (H3)** | 22px – 26px | 600 (SemiBold) | 1.25 | `-0.02em` |
| **Body Large** | 18px – 20px | 400 (Regular) | 1.6 | normal |
| **Body Standard** | 15px – 16px | 400 (Regular) | 1.6 | normal |
| **Eyebrow / Sub-tag** | 11px – 13px | 600 (SemiBold) | 1.2 | `+0.08em` (Uppercase) |
| **Mono / Tag Badge** | 12px – 13px | 500 (Medium) | 1.3 | normal |

---

## 4. Spacing, Grid & Layout System

* **Base Unit**: 4px / 8px grid system.
* **Generous Whitespace**: Minimum 96px–128px vertical separation between major landing sections (`py-24` to `py-32` in Tailwind).
* **Container Max Width**: `max-w-6xl` (1152px) for structured content; `max-w-7xl` (1280px) for wide showcase views.
* **Padding Hierarchy**:
  - Mobile containers: `px-5`
  - Tablet/Desktop containers: `px-8` to `px-12`
  - Cards & Panels: `p-6` to `p-10`

---

## 5. Distinctive Section Architecture (Zero Repetitive Grids)

Every section has its own visual personality and distinct composition:

### A. Hero Section — Asymmetrical Editorial
* Bold oversized statement with selective warm-white & violet keyword emphasis.
* Floating technical status chip: Live status indicator (e.g., `"Building intelligent systems & scalable web applications"`).
* Interactive dual action: Primary action ("Explore Work") + Secondary action ("Get in Touch").
* Reserved dynamic zone for future interactive 3D / canvas visual.

### B. Project Showcase 1: EV Charger Operations Platform
* **Visual Identity**: Mission-control, IoT telemetry, real-time operations aesthetic.
* **Composition**: Split-screen workbench featuring real system metrics, live charger status indicators, operational workflows, and deep architectural callouts.

### C. Project Showcase 2: GovOne
* **Visual Identity**: High-trust, civic-scale, extreme simplicity and accessibility.
* **Composition**: Clean full-width editorial case card with high-contrast Ivory & Ashoka Blue accents, citizen user flow, and measurable technical accomplishments.

### D. Project Showcase 3: QueryMate AI Business Intelligence
* **Visual Identity**: Intelligent, data-dense, conversational query pipeline.
* **Composition**: Interactive query-to-insight preview tile with step-by-step agent workflow visualization and real-time schema parsing demonstration.

### E. Technical Skills & Architecture Matrix
* **Composition**: Dynamic Bento-style composition with varied tile aspect ratios (wide 2x1, tall 1x2, compact 1x1) rather than a boring grid of icons.
* Categorized by Backend Systems, Frontend Engineering, AI & Agentic Tooling, and DevOps/Cloud.

### F. About & Curiosity Manifesto
* **Composition**: Magazine-style biographical narrative paired with an authentic timeline and current learning experiments (e.g., Agentic RAG, distributed architectures).

### G. Contact Section
* **Composition**: Clean, high-impact terminal or invite card with direct social links (GitHub, LinkedIn, Email) and quick copy-to-clipboard functionality.

---

## 6. Components & UI Elements

### Buttons
* **Primary Button**:
  - Background: Crisp Warm White (`#FAF8F5`) with black text (`#09090B`) or Electric Violet (`#8B5CF6`) with crisp white text.
  - Border: 1px translucent border.
  - Hover: Subtle scale `scale-[1.02]`, light accent glow, smooth transition (200ms ease-out).
* **Secondary / Ghost Button**:
  - Background: Translucent Charcoal (`bg-slate-900/60`).
  - Border: `border-slate-800` transitioning to `border-violet-500/50` on hover.
  - Hover: Background brightens slightly with text illumination.

### Cards & Panels
* **Subtle Depth**: Avoid flat solid boxes; use multi-stop dark gradients (`from-slate-900/80 to-slate-950/90`) with delicate 1px borders (`border-white/[0.08]`).
* **Hover Interaction**: Card borders highlight to violet, subtle top-edge illumination line (`before:absolute before:inset-x-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-violet-500/40 before:to-transparent`).

### Badges & Tech Chips
* Monospace font, compact padding (`px-2.5 py-1`), rounded-md.
* Background: Deep charcoal with hairline border and subtle purple or slate text tint.

---

## 7. Motion Principles & Cinematic Scrolling

* **Intentional & Subtle**: Motion exists to inform hierarchy and guide the eye, never as visual noise.
* **Timing & Easing**:
  - Hover transitions: `200ms` with `cubic-bezier(0.16, 1, 0.3, 1)` (snappy spring feel).
  - Scroll reveals: `500ms – 700ms` with slight upward translation (`y: 20` to `y: 0`).
  - Staggered entrances: `50ms – 80ms` delay between consecutive list/bento elements.
* **Scroll-Triggered Viewport Rules**:
  - Elements reveal once (`viewport: { once: true, margin: "-80px" }`) to prevent distracting re-animations during upward scrolling.
* **Future 3D Integration Guidelines**:
  - 3D elements will be isolated in dedicated canvas containers with graceful fallback states and full mobile performance optimization.

---

## 8. Responsive Design & Accessibility

* **Strict Mobile Parity**: All layouts adapt seamlessly to small screens (`sm:`, `md:`, `lg:`, `xl:` breakpoints) without horizontal overflow or clipped text.
* **Touch-Friendly Hit Targets**: Minimum 44px x 44px clickable areas on touch devices.
* **Accessible Contrast**: All text must meet WCAG AA standards (minimum 4.5:1 contrast against its background).
* **Motion Accessibility**: Respect `prefers-reduced-motion` media queries across all animations.
