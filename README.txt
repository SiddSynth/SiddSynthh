# Infinite Horizon — Stage 1 visual correction

Replace the existing file:
`components/hero/HeroScene.tsx`

with the file in this patch.

This revision removes the obvious rectangular horizon plane and builds a more visible layered surreal landscape with:
- multiple custom mountain silhouettes
- a more visible stylized terrain surface
- a circular violet horizon glow instead of a rectangular plane
- stronger atmospheric lighting and depth
- a denser but restrained particle field

Run `npm run dev` again (save the file; Next.js should hot-reload).

Note: this is still the Stage 1 static/ambient hero scene. Scroll-driven camera travel is Stage 2 and is not included in this patch.
