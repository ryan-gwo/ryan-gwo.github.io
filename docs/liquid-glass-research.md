# Liquid Glass research and navigation implementation rationale

Research and implementation updated **10 October 2026**, using the supplied iPadOS recording as the primary visual and motion reference. This document distinguishes Apple's published behavior, observations of that recording, and this website's approximation. The scope is the navigation bar and the controls that open from it. The September 27 validation remains a dated historical record; the October release changed the website default from 35 to 50 and slowed the selector clock to 0.8×.

## Correction after the browser review

The earlier verification did not establish that the **running development server** retained its router through builds. Its optimized Astro modules could return HTTP 504, forcing ordinary document navigation and destroying the selector. This revision gives `dev`, `sync` (checking), and `build` separate Vite optimizer caches. The identified stale server was restarted; a later file-watcher stall required another local refresh. The final open-tab test runs check/build while the page remains open, then verifies the same navigation node and HTTP 200 for all optimized dependencies.

Safari was deliberately excluded from background displacement in the previous implementation. It now uses an inert DOM mirror with ordinary SVG filtering. **The old statements below and in older artifacts describing Safari as CSS-only are superseded by this revision.** The near-black `#003b70` override is also removed: all navigation accents use the site's `--blue`, `#0071e3`, outside material color processing.

## What is current

Apple's **WWDC26 Platforms State of the Union** describes refinements in the 27 releases: stronger diffusion of complex background content, a darkened edge, brighter specular highlights, and a continuous appearance setting from ultra clear to fully tinted. The footage also demonstrates a uniform toolbar backing protecting text when content passes beneath some floating bars. That example is not a requirement to add a full-width backing to this site’s isolated capsule. These refinements build on the 2025 material rather than replace its principles. [1]

The public **About iOS 27 Updates** page, published **14 September 2026**, independently confirms the readability improvements and continuous appearance slider. These are released-system changes, not merely proposals inferred from early WWDC25 demonstrations. [2]

The current Materials HIG continues to distinguish the developer-selected **regular** and **clear** material variants from the user's preferred appearance and accessibility settings. Its visible change log lists 9 September 2025 as the latest entry; that date must not be presented as a 2026 HIG revision. [3]

## Material, light, and hierarchy

Liquid Glass is a digital material that joins optics and interaction. Lensing bends and concentrates background light to reveal its boundary and depth. Multiple layers adapt their tint, luminosity, and shadows to the background. Larger surfaces feel thicker through stronger scattering, refraction, and shadow. Highlights respond to interaction; the resting state remains quiet. A menu emerging from its control preserves the relationship between the trigger and its contents. These are coordinated visual behaviors, not a requirement to exaggerate distortion. [4]

The HIG reserves glass for the functional layer: navigation and controls floating above content. It recommends restraint and advises against using it for ordinary content surfaces. Regular glass blurs and adjusts luminosity to protect text and suits this text-heavy navigation. Clear is for rich media backdrops; Apple suggests a 35% dark dimming layer when that media is bright. That recommendation is contextual, not a universal navigation opacity. [3]

The site implements a continuous appearance preference while keeping a single light foreground palette. The inspected WWDC26 demonstration at **22:57–23:09** is the reference: minimum tint preserves recognizable podcast artwork and background lettering; maximum tint diffuses detail but retains broad pink/beige background color. The former 12–18px minimum blur, 72% text backing, and opaque endpoint did not reproduce that progression and have been removed.

**Correction concerning iPadOS 27:** WWDC26 *Modernize your UIKit app*, **12:03** [12], says automatic **scroll-edge effects** no longer switch between soft and hard styles; automatic now provides its own visuals. This is not evidence that Apple removed all background-dependent luminosity or color adaptation. The site's removal of section-based dark/light switching is an explicit design choice, not a claim that every Apple material now has a fixed palette.

## Motion and interaction rhythm

Apple's Motion HIG calls for brief, precise, purposeful feedback, consistent with an action's meaning. Input matters: touch can have more tactile emphasis than a trackpad. Motion must not delay repeated actions or obscure content, and users must be able to reduce it. [5]

Native SwiftUI provides interactive glass, coordinated shape morphing, and transition identity through its glass APIs. Grouped surfaces are rendered and transitioned together. Those APIs demonstrate the intended continuity but are not available as browser CSS. [6]

WWDC25 *Meet Liquid Glass*, **3:10–4:28**, explicitly joins visuals and motion: instant flexing and lighting, gel-like flexibility, and controls temporarily lifting into glass. The supplied iPadOS recording shows ordinary taps producing overlapping travel, swelling, lensing and recovery. The previous staged 80/280/120ms animation separated behaviors that should occur together. The revised controller uses a spring response from the first frame. Pointer effects stop when the pointer leaves and on touch-only devices; there is no perpetual shimmer or cursor magnetism.

**Apple does not publish a universal CSS blur radius, opacity, spring stiffness, damping value, or millisecond timing specification in these sources.** Any such numeric values used in this website are tuned implementation choices. They must not be described as Apple's exact constants. Nor do these sources disclose Apple's complete compositor or optical shader implementation.

## Readability, shape, and accessibility

Apple's adoption guidance recommends avoiding overlapping glass layers, preserving sensible spacing, using concentric rounded geometry, and applying scroll-edge separation where content passes beneath floating controls. Standard native controls adapt to accessibility preferences automatically; custom controls need explicit testing. [7]

WWDC25 explains that reduced transparency increases obscuration, increased contrast adds strong separation, and reduced motion removes elasticity. [4] For the website this means honoring browser-exposed reduced-motion, reduced-transparency, increased-contrast, and forced-color preferences, with a legible nontransparent fallback when backdrop filtering is unavailable. Browser support and operating-system preference exposure vary; this site cannot read Apple's native Liquid Glass slider directly. Its saved clearness setting is an independent website preference.

Validation should cover light and dark themes; rich media and dense text beneath the bar; top-of-page and scrolled states; open menus; keyboard focus and Escape; touch interaction; narrow viewports; all three locales; and accessibility fallbacks. Readability and normal DOM interaction take priority over optical fidelity.

## Existing web approaches considered

| Approach | Evidence and tradeoff | Decision for this Astro navigation |
| --- | --- | --- |
| Aave's CSS + SVG research | Ordinary SVG displacement can refract a small DOM layer across browsers. The current article also discusses Safari filter caching and the cost of large filtered scenes. SVG URL backdrop filtering has narrower support. [8] | Use live backdrop displacement in Chromium, ordinary SVG-filtered mirrored content in Safari, and ordinary SVG label displacement in both. |
| `simple-liquid-glass` 5.3.0 | The already installed MIT package offers a DOM mirror with source clipping before filtering. [13] | Adapt its mirror approach without importing React; reuse our existing worker maps. |
| `rdev/liquid-glass-react` | MIT React component; its own documentation describes reduced displacement fidelity in Safari and Firefox. [9] | Useful reference, but adding a React runtime solely for the existing Astro navigation is unnecessary. |
| `naughtyduk/liquidGL` | WebGL with a virtual viewport rasterizer. Its documentation notes large-lens and long-page limitations. [10] | Avoid whole-page rasterization for live, scrolling navigation and interactive menus. |

A normal CSS `filter` changes an element's own rendered output. Background refraction requires a backdrop effect or a separate rendered copy of the scene. Aave's compatibility table reports SVG URL backdrop filters in Chromium and their absence in Safari and Firefox. WebKit's public issue documents the limitation historically; that issue alone is not proof of current support. A Chromium enhancement must therefore not be the only rendering path. [8,11]

The selected architecture keeps real DOM links, buttons and menus. Ordinary SVG filters bend decorative DOM label copies only while the selector is raised; semantic labels remain accessible and their original visible glyphs are masked. CSS supplies tint, separation and highlights. Chromium uses SVG backdrop displacement; Safari filters a decorative copy of the scene. Both use the same diffusion and bounded luminosity curve. No whole-page snapshot, canvas text recreation or new framework runtime is used. The existing MIT-licensed dome math is reused in the worker; its notice is retained in `src/scripts/glass/THIRD_PARTY_NOTICES.md`.

## Implemented navigation

The persistent Astro shell remains in place. Routes, locale variants, storage key `nav-glass-tint`, and 0–100 range are preserved. The release default changes from 35 to 50; valid saved preferences retain their existing values. No framework or dependency was added.

| Layer | Implementation | Reason |
| --- | --- | --- |
| Geometry | 58px capsule, 29px radius, 44px targets; 14px top inset plus safe area | Concentric shape and usable controls |
| Page clearance | `main` has no top padding; section backgrounds start at y=0; heading/anchor/sticky clearance uses `--nav-clearance` (96px plus safe area) | Remove the obsolete 48px strip without covering headings |
| Diffusion | `18 × t²` px, where t is preference / 100: 0 at minimum, 1.125px at 25 | Recognizable detail at minimum, continuous increase through midpoint to maximum |
| Tint | White alpha `0.04 + 0.26 × t`: 10.5% at 25 | Preserve transmitted background color even at 100 |
| Foreground luminosity | Both renderers derive protection alpha from refracted luminance: `.62 .58 .48 .34 .20 .10 .035 .008 0` | Lift dark values while leaving bright values and white bounded; no nested white shape or palette switching |
| Capsule lens | SVG displacement in the native backdrop or DOM mirror, scale 27; licensed dome gradient plus curved meniscus profile | Restrained central bending and stronger curved boundary refraction |
| Scroll-edge backing | Removed entirely | Scrolling introduces no additional full-width surface, blur or layout space |
| Selection | Exact damped spring: position/size frequency 23 rad/s, damping .82; swelling excited for 185ms with its own spring | Movement, lift, width, height, radius, refraction and light overlap; velocity is preserved on retarget |
| Selector optics | Cached nine-slice displacement profile; ordinary SVG text displacement scale `18 × elevation`, selector background scale `14 × elevation` in both renderers | Crossed glyphs bend; the rounded blue clip is applied after displacement |
| Deformation | Width up to +38%, height up to +32%, radius flattens during elevation; constrained to the navigation segments | Transient expansion without covering adjacent search/language controls |
| Menus | 340ms opening, 140ms closing; interruptible | Preserve the existing disclosure and keyboard behavior |
| Accessibility | Opaque material for reduced transparency, increased contrast, or unsupported backdrop filters; system colors for forced colors | Full opacity is an accessibility/fallback state, not the slider endpoint |

These values are tuned web approximations, not Apple's unpublished constants. Both renderers preserve highlight detail better than the former brightness multiplier, but still compress dark contrast to keep dark labels legible. Safari renders both background and selector-text refraction through ordinary SVG filters. CSS `contrast(.28) brightness(1.5625)` remains only the temporary/unsupported rendering fallback. The page remains usable with JavaScript disabled through native disclosure menus and semantic links.

Displacement textures are generated and encoded in a module worker using OffscreenCanvas. A six-entry geometry cache avoids recomputation; generation IDs reject stale resize replies, and the existing texture remains active until the replacement is ready. Resize/font/observer work is coalesced with animation frames. The native backdrop needs no scroll work. The mirror translates its cached source roots on scroll and separately tracks the existing CV sticky sidebar; it does not clone, encode textures, or scan paragraphs while scrolling. Pointer lighting is limited to one update per frame. The homepage's repeated staggered entrance is removed. The saved preference is applied in the head before paint and preserved through Astro swaps.

`nav-glass.css` is the sole owner of navigation geometry and responsive rules. The superseded full-width header styles and old breakpoint spacing were removed from `global.css`. Styles ship with the server-rendered document; initialization removes no spacer and does not reposition or hide main content. The serif font is preloaded on every route, and the fixed brand width prevents its font swap from shifting the tabs.

The server-rendered active link already has the shallow resting fill. Optical enhancement starts in a task after the first paint, avoiding forced initial-document layout. After geometry is cached, the controller paints the selector and decorative neutral/accent copies before atomically enabling them. Copies are `aria-hidden`, inert and noninteractive. The neutral copy excludes the lens interior; the blue copy is displaced and then clipped to the exact rounded lens. There is no second sharp glyph underneath, and no blue outside the lens. Reduced transparency disables distortion; forced colors hides the copies and restores the semantic labels in system colors.

`aria-current` changes on route commit independently of the visual destination. Pending navigation holds the spring raised at its destination; commit releases it. Abort signals return it toward the committed route. Route swaps, history, fonts and resizing update cached targets without resetting velocity or elevation. Reduced motion selects immediately. Animation frames write cached geometry and filter attributes without layout reads, texture generation or encoding. The nine selector tiles are generated once in a worker and stretched as geometry changes; the previous capsule map stays active until a replacement is ready.

## Recording observations and visual evidence

Primary reference: the supplied `ScreenRecording_09-27-2026 19-13-01_1.mov`, duration 13.112s, displayed 814×162. The user identifies its appearance as 25%. Its variable frame rate contains a gap from about 8.40 to 8.52s, so the first transition is unsuitable for precise timing. The fully captured intervals around 9.75–10.30s and 11.35–11.95s have approximately 60fps sampling.

| Recording time | Visible evidence | Consequence |
| --- | --- | --- |
| 5.500s | Pink icon and underlying lettering remain identifiable; curved edges stretch and compress their shapes | Calibrate 25 with transmitted detail and a curved optical profile |
| 9.783s | Games is selected with a shallow gray fill | Quiet resting fill; remove the former deep inset shadow |
| 9.867s | Moving lens crosses and bends letters | Apply real displacement to crossed glyphs, not only a blue color clip |
| 9.983s | Destination lens is wider/taller with a raised boundary and temporary lighting | Swelling, travel and refraction overlap |
| 10.200s | Lens has recovered into its shallow resting shape | Most travel around 150–180ms, recovery around 400ms |
| 11.35–11.95s | Return traversal shows the same overlapping response | Support long travel and velocity-preserving reversal |

These are observations, not Apple's published constants. The recording colors the destination text immediately; the website deliberately retains the user's clarified rule: **blue only inside the lens, while crossed letters refract**.

![Annotated recording](liquid-glass-validation/ipados27-reference-analysis.png)

### Timing comparison

The comparison uses the original recording from 9.783s alongside frames produced by the actual production controller at controlled 60Hz, with a synthetic route commit at 67ms. The labels and dimensions differ; this compares the sequence of travel, deformation and recovery, not identical pixels or an end-to-end performance run. Reference and website clocks advance together. A final 0.6s hold is added only to make the movie easier to review.

[Play synchronized comparison](liquid-glass-validation/synchronized-comparison.mp4)

![Synchronized comparison frames](liquid-glass-validation/recording-spring-comparison.png)

The earlier controlled comparison establishes the spring response but did not prove that the user's live development router remained healthy. The **new real-click recording** verifies adjacent travel, long traversal, reversal, delayed commit, cancellation by a superseding navigation, history and locale switching. It uses the current production build. The accompanying network record confirms route fetches and a single initial document request.

[Play current route navigation](liquid-glass-validation/navigation-september27.mp4)

![Visible intermediate route frames](liquid-glass-validation/route-transition-september27.png)

The following timing observations belong to the earlier controller calibration; the spring itself is unchanged in this fix. In that run, peak swelling appeared at **210ms** for adjacent travel and **196ms** for long travel. The selector reached about **57.2px height from 44px** (30% expansion) with about 36% width expansion. Repeated reversals can reach the constrained maxima of +38% width and +32% height. Rest was recorded at **443ms**, **478ms** and **456ms** after the respective navigation event. The longer movement retains a small spring tail; this is not a claim that all routes settle in exactly 450ms. The position spring's independently checked response reaches about 96.5% of a fixed destination at 160ms.

### Actual glyph refraction

The matched images below show the same crossing pose with the ordinary SVG text filter enabled and disabled. The edges of Guo and CV change shape with filtering. The original sharp glyph is absent inside the lens and the displaced blue copy stays within the final rounded clip. This was directly inspected in installed Chrome and native macOS Safari. No filter-ID cycling was necessary for this cached texture and geometry update path in the tested Safari.

![Chrome filtered versus unfiltered](liquid-glass-validation/chrome-glyph-refraction.png)
![Safari filtered versus unfiltered](liquid-glass-validation/safari-glyph-refraction.png)

### Material range

The real Chromium navigation was inspected at **0, 25, 35, 50 and 100** over the nebula photograph, dense text and alternating black/cream/pink/blue stripes. These injected diagnostic backgrounds are not shipped website content. At 0 there is no diffusion; at 25 recognizable detail passes through the capsule; at 100 broad color remains. The luminosity lift compresses dark backgrounds to protect dark labels. It does not add a separate white interior shape. The September implementation default was **35**; the October release default is **50**.

![Minimum material](liquid-glass-validation/stripes-0.png)
![Reference setting 25](liquid-glass-validation/stripes-25.png)
![Maximum material](liquid-glass-validation/stripes-100.png)
![Photographic background at 25](liquid-glass-validation/photo-25.png)
![Text background at 25](liquid-glass-validation/text-25.png)

Dense background text is intentionally recognizable at low settings, so it can still compete with navigation text. Safari now bends background shapes and letters using the same capsule map, and adds selector displacement while raised. Neither implementation reproduces Apple's proprietary shader exactly. Colored edge reflections are subtle raised-state CSS highlights, not a claim of physical chromatic dispersion.

## Safari mirror details and visual evidence

The mirror is a persisted sibling outside the navigation's CSS ancestry. Only `main` and the footer are copied. It is inert, `aria-hidden`, noninteractive and paint/layout-contained. Scripts, overlays, embedded browsing contexts and copied stylesheets are removed. IDs are namespaced and local SVG references rewritten; Astro's scoped style attributes are preserved. Copying MathJax stylesheets was found to reload font definitions and repeatedly trigger refreshes, so the mirror relies on the original document's styles instead.

The source is clipped **before** filtering to the capsule plus up to 72px of sampling margin. The guard is clamped to the viewport edges. The filter and its parent retain that expanded geometry, and an inset rounded clip cuts the final output back to the capsule. Native Safari inspection found that a negative filter origin inside a capsule-sized parent shifted SourceGraphic and produced a flat strip at the top; the expanded parent fixes it.

Sanitization yields after approximately 4ms of work. Detached replacements are prepared before replacing the old source. Route, image, font, content and layout changes invalidate the mirror; ordinary scroll only changes cached translations. Maps decode completely before a new filter ID is attached. Safari receives capsule and nine-slice selector textures together to avoid caching an empty `feImage`. The previous valid filter stays active while replacements are prepared.

These matched **native Safari 27** captures change displacement scale only; diffusion, tint and luminosity processing stay fixed. All five settings were inspected over photographs, text and stripes. At 100, diffusion deliberately makes bending less apparent while transmitted color remains.

![Safari stripes, displacement enabled and disabled](liquid-glass-validation/safari-stripes-comparison.png)
![Safari text, displacement enabled and disabled](liquid-glass-validation/safari-text-comparison.png)
![Safari photograph, displacement enabled and disabled](liquid-glass-validation/safari-photo-comparison.png)

The next frame is a real Safari route commit with animation callbacks held at approximately 120ms for inspection. It establishes visible travelling geometry and bent, partially clipped blue glyphs; it is **not a normal-speed recording**. A second screenshot shows the raised lens while an actual Astro loader is delayed.

![Safari travelling selector](liquid-glass-validation/safari-moving-selector.png)
![Safari pending navigation](liquid-glass-validation/safari-pending-selector.png)

## Final validation on 27 September 2026

- `npm run check`: **74 files**, zero errors, warnings or hints. `npm run build`: **71 pages**, Pagefind **68 pages in three languages**.
- Genuine development and production clicks in Chromium's native and mirror paths: **one initial document request and nine route fetches** in each run, persistent navigation identity, no page errors. Sampled sequences contain **199–223 distinct selector positions**. The saved video and inspected intermediate frames demonstrate visible animation beyond coordinate changes.
- Adjacent/long travel, rapid reversal, delayed commit holding, superseding navigation recovery, back/forward and locale switching passed. A real failed route fetch falls back to document navigation and restores the correct server-rendered selection. Preventing `astro:before-preparation` intentionally requests Astro's hard-navigation fallback; it is not a way to test an aborted fetch.
- **120 layout cases**: native and mirror renderers; home, Resources, CV and the long metric article; English, Simplified Chinese and Traditional Chinese; **1440×900, 1077×746, 834×1112, 390×844 and 740×390**. Main stays at document y=0, headings clear the capsule by at least 24px, no horizontal overflow or duplicate IDs. CV sticky source/mirror alignment differs by less than 1px at five scroll positions. Scrolling leaves mirror revision unchanged.
- Keyboard ArrowDown/Escape, focus behavior, search results, saved value 25, full-opacity `rgb(0, 113, 227)` accents, immediate reduced-motion selection, reduced transparency, forced colors and JavaScript-disabled route navigation passed. Reduced transparency and forced colors hide the mirror in CSS before JavaScript responds.
- **Native Safari 27 at 1454×790**: photo/text/stripe appearance 0/25/35/50/100, enabled/disabled background displacement, route commits, adjacent/long travel, raised pending selection, reversal, history, all three locales and scrolled CV inspected. Normal navigation samples retained the same shell with roughly 20–29 distinct intermediate positions. Safari screenshots are actual native output; Chrome with a Safari user-agent is used only to automate mirror-path regression, not as Safari-engine evidence.
- A development tab remained open throughout check/build; its subsequent click retained the original navigation node and all **21** optimized dependency requests returned **200**. The router's cache directory remains `.vite/dev/deps`.

No new dependency or framework was added in this revision. Existing experimental packages were left intact. No commit or publication was performed.

### Performance

Installed Chrome, local development/production, fresh contexts, disabled cache, **4× CPU slowdown**, 1077×746. These numbers measure the final code, not public-network loading times. Mirror preparation is elapsed time across yielding tasks; it is not a single blocking callback.

| Server / renderer | Home initialization | Metric-article initialization | Mirror preparation, home / article |
| --- | ---: | ---: | ---: |
| Development / native backdrop | 17.5ms | 22.4ms | — |
| Development / DOM mirror | 18.5ms | 20.7ms | 26.1 / 39.8ms |
| Production / native backdrop | 17.9ms | 30.6ms | — |
| Production / DOM mirror | 19.8ms | 32.0ms | 37.5 / 40.4ms |

All measured navigation initializations are below **50ms**. The maximum measured animation-frame callback during travel/settling was **4.2ms** for native backdrop and **7.0ms** for the mirror path. These include frame callbacks coincident with movement and do not measure GPU cost. Native Safari's latest directly measured startup was **20ms**, with a 10ms source refresh in that sample; route/font refresh elapsed time varied and is recorded separately.

The page as a whole can still produce long layout tasks under throttling. A focused article trace recorded **207.8ms** before enhancement, including **180.6ms document layout**, and a **74.9ms** route-swap task including layout/style and Astro lifecycle work. No repeated mirror-font refresh loop remained. These page-wide costs must not be described as eliminated or confused with the navigation-init measurement.

### Evidence and limits

[Regression results](liquid-glass-validation/regression-september27.json), [4× timings](liquid-glass-validation/performance-september27.json), [layout trace summary](liquid-glass-validation/trace-september27.json), [open-tab check/build](liquid-glass-validation/open-build-september27.json), [fallback and accessibility](liquid-glass-validation/additional-september27.json), [native Safari frame samples](liquid-glass-validation/safari-september27.json).

The original first-paint top strip remains unreproduced. The final in-app preview at 563×746 reports body, main, first section and hero image all at y=0 with zero padding/margin; the capsule begins at y=14. Its direct document-viewport screenshot is saved as [final-in-app.png](liquid-glass-validation/final-in-app.png). No compensating page offset was introduced. Native Safari high-speed first-paint and normal-speed movie capture remain unverified: the macOS recording UI timed out before recording began. Native evidence consists of real-route frame samples, direct visual inspection, matched optical screenshots and an explicitly held travelling frame. Frame logs from the temporary probe include held-frame experiments and some overlapping earlier samplers; they must not all be treated as uninterrupted frame-rate measurements.

Physical iPad/iPhone, Firefox, OS-level accessibility toggles and pixel parity with Apple's proprietary compositor were not verified. Native Safari was tested at desktop size; the full multilingual responsive matrix was automated in Chrome for both rendering paths. Media-query accessibility checks use Chromium emulation. The mirror covers this site's static content and known sticky sidebar; future canvas/video/shadow-DOM or continuously animated page content would need explicit mirroring support.

## Release validation on 10 October 2026

The release keeps the saved `nav-glass-tint` value and the 0–100 range, but a new browser starts at **50** and the reset control returns to **50**. Existing saved values survive reloads, Astro route swaps, locale changes and the open-tab check/build cycle. The default is declared consistently in the prepaint CSS, server-rendered desktop/mobile controls, JavaScript initialization/reset and optical initialization.

The selector now advances its existing velocity-preserving spring with a local clock at **0.8× real time**. This is a website tuning value chosen from the supplied recording, not an Apple constant. Warmed Chrome measurements at 1077×746 show long-travel peak swelling at **196.4ms → 246.2ms** and the last active frame at **463.1ms → 562.9ms**; adjacent travel settles at **429.5ms → 529.9ms**. Native Safari 27 measurements show Home→Research **197/430ms → 248/531ms** and Resources→Home **200/464ms → 246/579ms** (peak swelling / last active frame). The spring remains interruptible: rapid reversal, pending-route holding, history, locale changes and delayed route commits retain the same navigation shell.

Fresh Chromium regression covered English, Simplified Chinese and Traditional Chinese at desktop and 390px mobile sizes, keyboard navigation, search, reduced motion, JavaScript-disabled routing, saved values and reset. The development tab stayed open while `npm run check` and `npm run build` ran; the original navigation node remained in place, and all 21 optimized dependency requests returned HTTP 200. The final exact-checkout validation passed `npm run check` (69 files, zero diagnostics), `npm run build` (71 pages, Pagefind 68 pages in three languages), and `git diff --check`.

Native Safari 27 used the real mirror renderer and actual route clicks. Refraction remained visible over photographs, text and stripes, including the raised selector; matched frame telemetry confirms the slower travel and recovery. The Safari saved-value interaction was validated by moving the native slider to 75 and reloading, then using the reset control to return to 50. Native Safari evidence is direct inspection and frame telemetry rather than a normal-speed movie capture. Cold page layout and font work remain separate from the tuned selector clock; no claim is made that they disappear on a throttled first load.

![Chrome release transition](liquid-glass-validation/release-chrome.png)

Evidence: [Chrome release telemetry](liquid-glass-validation/release-chrome-october10.json), [0.8× recording](liquid-glass-validation/release-rate-0.8.webm), [rate-1 comparison](liquid-glass-validation/release-rate-1.webm), [open-tab check/build](liquid-glass-validation/release-open-build-october10.json), and [Safari release telemetry](liquid-glass-validation/release-safari-october10.json).

## Primary sources

1. Apple, **Platforms State of the Union**, WWDC26, design section. Retrieved 25 September 2026. https://developer.apple.com/videos/play/wwdc2026/102/
2. Apple Support, **About iOS 27 Updates**, published 14 September 2026. Retrieved 25 September 2026. https://support.apple.com/en-us/149076
3. Apple Human Interface Guidelines, **Materials**, current page retrieved 25 September 2026. https://developer.apple.com/design/human-interface-guidelines/materials — structured page content: https://developer.apple.com/tutorials/data/design/human-interface-guidelines/materials.json
4. Apple, **Meet Liquid Glass**, WWDC25; chapters Dynamics (1:29), Adaptivity (6:00), Principles (10:31). https://developer.apple.com/videos/play/wwdc2025/219/
5. Apple Human Interface Guidelines, **Motion**, current page retrieved 25 September 2026. https://developer.apple.com/design/human-interface-guidelines/motion — structured page content: https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json
6. Apple Developer Documentation, **Applying Liquid Glass to custom views**. https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views
7. Apple Developer Documentation, **Adopting Liquid Glass**. https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass
12. Apple, **Modernize your UIKit app**, WWDC26, 11:50–12:21 (especially 12:03). https://developer.apple.com/videos/play/wwdc2026/278/

## Community implementation sources

8. Aave Design, **Building glass for the web**. https://aave.com/design/building-glass-for-the-web
9. `rdev/liquid-glass-react`, project README and license. https://github.com/rdev/liquid-glass-react
10. `naughtyduk/liquidGL`, project README, retrieved 25 September 2026. https://github.com/naughtyduk/liquidGL
13. `simple-liquid-glass` 5.3.0, MIT DOM-mirror implementation. https://github.com/lucaperullo/simple-liquid-glass
11. WebKit Bugzilla, **backdrop-filter does not support SVG filters**, issue 245510. https://bugs.webkit.org/show_bug.cgi?id=245510

Official page content was verified against current Apple pages, including the HIG structured content and WWDC transcripts. The source links identify the retrieved material.
