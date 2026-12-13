---
name: portfolio-dataviz
description: Use when adding a chart, diagram or data visual to a case study on Nikhil's portfolio site. Hand-coded inline SVG that matches the site's minimal case-file style; no chart libraries.
---

# Portfolio data visuals

These visuals let someone skimming the page get the point of a section **without reading it**. Every visual has one job: make a single point that someone understands in about 3 seconds.

## Hard rules for this site

- **Inline SVG + plain HTML/CSS only.** No Chart.js, D3, frameworks or CDNs. The site is hand-coded and stays that way.
- **No animation, no hover effects.** The site deliberately avoids them. Charts are static and **directly labelled**, so no tooltip is needed.
- **Use the site's own colours.** Read them from the existing CSS (variables or the colours already used). Use **one accent colour** for the thing that matters and greys for everything else. No rainbows.
- **Typography matches the site.** Same font, lowercase labels, small sizes.
- Must work on mobile: use `viewBox` + `width:100%`, and check that labels don't collide at 375px wide.

## How to make each visual

1. **Write the headline first.** The chart title is a sentence that states the finding, e.g. *"finding one book took up to 7 minutes, and 4 of 6 people needed help"*, not *"time taken"*.
2. **Pick the simplest form:**
   - one striking number → a big **hero number** with a one-line caption, not a chart
   - comparing a few values → **horizontal bars**, sorted, labelled at the bar end
   - a process or system → a **flow diagram** (boxes + arrows, left to right)
   - a mapping (A → B) → **two columns with connecting lines**
   - parts of a whole with few parts → bars, **not a pie**
3. **Highlight one thing.** The key bar or box gets the accent colour; everything else is grey.
4. **Recessive structure.** No gridlines or only very light ones, no chart border, no 3D, no shadows.
5. **Add a source line** under every chart, e.g. *"source: our timed survey, n = 6"*.

## Honesty rules (non-negotiable)

- **Plot only real data** from the project decks or from Nikhil. Never invent numbers to fill a chart.
- **Zupto's bill numbers are illustrative**, not real. Any chart using them must say *"illustrative"* in the caption itself, not only in the text.
- Small samples are fine, but say the sample size (*n = 6*).

## Accessibility

- Wrap each visual in `<figure>` with a `<figcaption>` (headline + source).
- Add `role="img"` and an `aria-label` that states the finding in words.
- For charts with numbers, add `<details><summary>data</summary><table>…</table></details>` under the chart.
- Text contrast must be readable on the site background. Never use colour alone to carry meaning; add a label too.

## Ideas per case study (real data only)

- **learning commons**: horizontal bars of time to find a book: mokshada 7:03, tanmay 4:33, shravani 4:00, harshada 3:00, nikhil 2:00, sreejit 1:30; mark who needed help (4 of 6). Plus a hero number: *"4 of 6 needed the librarian."* Also a small diagram of the rack + cell code: *rack 7 → cell 7F*.
- **pou-ras**: a flow diagram (strike → led ready → rhythm → mic → arduino → 9 patterns → 3 moods → pumps). Plus a mapping diagram: happy → citrus, neutral → green apple/pear, sad → pomegranate/cranberry/grape.
- **ghar**: a setup diagram (breath → co sensor → microcontroller → unity → headset), with the physical and virtual kitchen side by side.
- **zupto**: a stakeholder diagram (who runs it, who benefits, who suffers, where the user sits); the bill breakdown only if it is labelled *illustrative*.
- **ministry of misconduct**: probably no chart. A diagram of the stamp/shred decision loop at most.

## Before calling it done

Open the page in a browser at desktop and mobile widths and look at it: check for overlapping labels, cut-off text, and whether the headline is readable at a glance.
