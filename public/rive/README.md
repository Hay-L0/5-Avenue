# Rive Assets — The 5th Avenue

No compiled `.riv` binary files exist in this repository yet.
The `RiveObject` component (`/components/rive/rive-object.tsx`) gates network requests behind an explicit `available={true}` prop so no 404 `HEAD` errors occur before assets exist, rendering a live interactive brand SVG fallback until the corresponding `.riv` asset is authored in Rive Editor (or sourced from the Rive Community Marketplace) and placed here.

## Planned Interactive Slots

| File Path | Mount Location | State Machine | Suggested Inputs | Current Fallback |
| --- | --- | --- | --- | --- |
| `/public/rive/broadcast-orb.riv` | `components/sections/hero/hero-grid.tsx` (Hero feature card) | `BroadcastState` | `isHovered` (bool), `isEngaged` (bool) | `HeroSignalViewfinder` (interactive SVG) |
| `/public/rive/culture-deck.riv` | `components/sections/highlights-section.tsx` (Highlights heading) | `CultureState` | `activeCategory` (number) | `CultureOrbitStamp` (interactive SVG) |
| `/public/rive/participation-beacon.riv` | Reserved for future `/participate` route | `BeaconState` | `isFocused` (bool) | Not yet mounted (route does not exist) |

## Brand Palette
- Black: `#101010`
- White: `#FFFFFF`
- Yellow: `#FFD400`
- Neutral: `#F4F4F0`
