---
name: Dr Nicolas Van Labeke — Portfolio
description: 25 years of precise practice — research and engineering drawn as one continuous proof
---

# Design System: Dr Nicolas Van Labeke — Portfolio

<!-- impeccable:design-map -->

Name: Dr Nicolas Van Labeke — Portfolio
North Star: "The Construction on Tracing Paper"
Rules:

- The One Red Rule. The compass-arc red appears exactly once per surface — on the single element that is active, current, or selected.
- The No-Decoration Rule. If removing an element makes the surface less informative, it was earning its place.
- The Incline Rule. The display face carries a geometric incline — not italics as emphasis, but incline as character.
- The Flat-by-Construction Rule. No shadows.
- The Live Line Rule. Every interactive element carries exactly one line weight and one ink tone per state — rest, hover, focus, active, selected, disabled — drawn from the existing graphite ramp, never invented per component.
  Don't:
- Don't use Compass-Arc Red for anything that is not the single active / current / selected element on that surface.
- Don't add a shadow to any element — depth comes from line weight and tonal ramp, not blur.
- Don't round corners except at arc-defined geometry (the single compass sweep per surface, plus the bounded radio-dot exception).
- Don't add a decorative element that is not also structural — every mark on the drawing earns its place.
- Don't use italic for emphasis in body text — italics are reserved for titles of works only.
  Do:
- Do use graphite line-weight hierarchy to encode importance: heavy for primary structure, medium for secondary, ghost for grid and guides.
- Do let density carry seriousness — pack information at calibration-grade density and trust the reader.
- Do use tabular figures for all dates, counts, and measurements so columns align without tricks.
- Do treat the timeline as a ruled dimension line: endpoints labelled, the span annotated, intermediate marks tick-spaced.
- Do make navigation emerge from the construction — dimension lines and arc labels that are also links, not a separate system laid over the drawing.
  Map: src/styles/utilities/index.css
  Full: .impeccable/design-full.md (read a section when you need its detail)
