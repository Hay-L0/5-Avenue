# SVGator Source Assets — The 5th Avenue

These files are **clean, un-exported static vector source SVGs** prepared in `/public/svg/svgator-sources/` for manual keyframe authoring and export in SVGator. They have **not** been exported from SVGator yet.

In production, matching live animated React/SVG components in `/components/svg/avenue-illustrations.tsx` render via Anime.js v5 / Motion.dev. Once you animate and export an asset from SVGator, save the exported file to `/public/svg/` and mount it via `<SvgatorEmbed />` (`/components/svg/svgator-embed.tsx`).

## Asset Manifest

| Source File | Intended Export Path | Section / Component | Export Mode | Status |
| --- | --- | --- | --- | --- |
| `svgator-sources/campus-story-compass.svg` | `/public/svg/campus-story-compass.svg` | `IntroSection` | `image` (CSS) or `object` (JS) | Awaiting manual SVGator export (live Anime.js fallback active) |
| `svgator-sources/broadcast-signal-wave.svg` | `/public/svg/broadcast-signal-wave.svg` | `LatestDropsSection` | `object` (hover/click) | Awaiting manual SVGator export (live Motion.dev fallback active) |
| `svgator-sources/culture-orbit-stamp.svg` | `/public/svg/culture-orbit-stamp.svg` | `HighlightsSection` | `object` (click spin) | Awaiting manual SVGator export (live Motion.dev fallback active) |
| `svgator-sources/avenue-signoff-mark.svg` | `/public/svg/avenue-signoff-mark.svg` | `Footer` | `image` (CSS) | Awaiting manual SVGator export (live Anime.js fallback active) |
| `svgator-sources/not-found-signal.svg` | `/public/svg/not-found-signal.svg` | `app/not-found.tsx` | `image` (CSS) | Awaiting manual SVGator export (live Motion.dev fallback active) |
| `svgator-sources/admin-empty-signal.svg` | `/public/svg/admin-empty-signal.svg` | `ContentEmptyState` | `image` (CSS) | Awaiting manual SVGator export (static editorial mark active) |
