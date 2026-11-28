# UI redesign research — pre-canvas findings

Research done before design work, from primary sources only. This file records what
the sources actually say so the next design pass is not a repeat of the existing
canvas.

## Sources

| Source | Location |
| --- | --- |
| Project UI spec | `DESIGN-SPEC.md` (repo root) and `AGENTS.md` |
| Motion | [`raphaelsalaja/skills` → `skills/animate/SKILL.md`](https://github.com/raphaelsalaja/skills/blob/main/skills/animate/SKILL.md) |
| Responsive | [`wshobson/agents` → `plugins/ui-design/skills/responsive-design`](https://github.com/wshobson/agents/tree/main/plugins/ui-design/skills/responsive-design) |
| Accessibility | [`wshobson/agents` → `plugins/ui-design/skills/accessibility-compliance`](https://github.com/wshobson/agents/tree/main/plugins/ui-design/skills/accessibility-compliance) |

The full upstream texts are cached locally in `/tmp/opencode/tankas-research/` while
this session runs.

## 1. What the project already says (important contradiction)

`DESIGN-SPEC.md` explicitly says **"keep + elevate existing brand"** and prescribes
the exact tokens that were in the redesign prompt:

- Green `#38E07B`, dark `#0E1A13`, bg `#F7F9F8`
- `Syne` display + `DM Sans` body
- 4pt grid, radii 8/12/16/20/999
- Light/dark pairs, mobile 390×844, desktop 1440×1024

It also records that the canvas is already complete: **21 designs × light/dark = 42
screens plus 5 reusable components**, with 0 layout problems, and that most of those
screens are already implemented in the app (21 routes, tsc/eslint/build green).

So a directive to "use the same font and colours" is literally what both the redesign
prompt and the repo spec say. Rebuilding the same visual language is the expected
result unless the brief is changed. **This needs a human decision before more canvas
work** — see the open question at the end.

## 2. Motion — `animate` skill

The skill's rules, verbatim in substance:

1. **Find the teleports first.** Walk the flow and list every moment where content
   jumps between states with nothing between it — what jumps, and what triggered it.
   Motion added before that list exists is a finding (`animate-find-teleports`).
2. **Gate by frequency.** Write a daily count beside each moment. Strike anything
   over 100/day and anything triggered by typing, shortcuts or keyboard nav. 10–100/day
   gets functional motion only; under 10/day may also take delight. No count = finding
   (`animate-gate-by-frequency`). Use analytics where available, otherwise label as an
   estimate.
3. **Explain the change, smallest motion that works.** Opened by a control → grow from
   that control. Added/removed/reordered siblings → layout animation. Container resize
   → animate size. Content swapped in place → cross-fade. Item moved between places →
   one shared element. Bounce/slide where a cross-fade explains it is a finding.
4. **One delight moment per flow**, only where the gate allows, on top of functional
   motion. Never a scroll reveal or idle loop.
5. **Build with the project's existing animation library**, or CSS transitions when
   there is none. Do not introduce a second library.
6. **Show before and after**: record each moment at 1× and 0.25×, plus a third pass with
   `prefers-reduced-motion: reduce` emulated. Trigger twice within 100ms and reverse
   halfway to check interruption. No recording = finding (`animate-before-and-after`).

Severity: HIGH breaks behaviour or loses work, MEDIUM visible/inconsistent, LOW polish.
`Block` if any HIGH remains.

## 3. Responsive — `responsive-design` skill

- Mobile first; breakpoints from **content**, not devices.
- Fluid values over fixed ones; example patterns use
  `clamp(2rem, 5vw + 1rem, 4rem)` for display and `clamp(1rem, 2vw + 0.5rem, 1.5rem)` for body.
- Container queries for component-level responsiveness; CSS Grid with
  `repeat(auto-fit, minmax(min(100%, 280px), 1fr))` for card grids.
- Touch targets **≥44×44px**.
- Avoid horizontal overflow, fixed widths, `100vh` on mobile, tiny text, squished images.
- Test on real devices; optimise images and lazy-load off-screen content.

## 4. Accessibility — `accessibility-compliance` skill

- WCAG 2.2 AA/AAA; all normal text **≥4.5:1**, large text ≥3:1 in **both** modes.
- The spec calls out the exact trap: `#38E07B` is a **fill**, never a text colour on
  light backgrounds. Use `primary-ink` (`#0F9D4F` light / `#5BE894` dark) for text.
- Pills must carry a **text label**, never colour alone.
- Semantic HTML over ARIA; keyboard-first; never remove focus styles (style them).
- Skip links, logical tab order, focus management/trapping in dialogs, live regions for
  dynamic changes, text alternatives, support 200% zoom.
- Honour `prefers-reduced-motion` and `prefers-contrast`.
- Test: axe/WAVE/Lighthouse plus real assistive tech (VoiceOver, TalkBack, NVDA/JAWS).

## 5. Canvas gotchas already recorded in `DESIGN-SPEC.md`

- `Copy()` ignores a `descendants` map keyed by name; use `Update()` on copied ids.
- Copying a screen and deleting children leaves non-laying-out nodes; replace the
  container or build fresh.
- Text nodes reject `padding`; wrap them in a frame.
- A horizontal card with a `fill_container`-height child needs a fixed card height.

## Open decision before any more canvas work

The sources do not support a *visual* departure — they support a *behavioural* one.
"Rebuild every screen" using the prescribed tokens reproduces what is already in the
file. To proceed meaningfully, one of these must be chosen:

1. Keep the brand tokens but change the **composition**: new layout rhythm, larger
   display type, different card/chip architecture, explicit 44px targets, and a
   documented motion map built from the `animate` rules.
2. Change the **visual language** (new palette/type/spacing) and ignore the section of
   `DESIGN-SPEC.md` that says "keep + elevate existing brand" — requires amending the
   spec and the code tokens too.
3. Stop rebuilding and instead gap-fill the existing 42-screen canvas, which the spec
   says is already complete and mostly implemented.

No further design edits were made after these findings were written. The partial
screens created earlier in this session (landing, onboarding, new components) can be
discarded and the committed `ui.pen` restored from git if option 2 or 3 is chosen.

---

# Visual inspiration research — CollectUI + Mobbin

Requested direction: cartoonish, colourful, game-like, not serious. Research only;
no canvas edits were made in this step.

## Sources checked

- CollectUI: `https://collectui.com` — categories and posts are served from the site's
  public Supabase dataset (`collectui_categories`, `collectui_posts`). Retrieved 215
  categories; relevant ones include `illustration`, `character-animation`,
  `funny-animation`, `geometrical`, `shape-invasion`, `app-screens`, `welcome-screen`,
  `onboarding`, `dashboard`, `statistics`, `button`, `dark-mode`.
- Mobbin public catalog pages (text/metadata only; full screens require an account):
  - Education: `https://mobbin.com/explore/mobile/app-categories/education`
  - Entertainment: `https://mobbin.com/explore/mobile/app-categories/entertainment`
  - Lifestyle: `https://mobbin.com/explore/mobile/app-categories/lifestyle`
  - Agent/evidence rules: `https://mobbin.com/llms-full.txt`
- Mobbin explicitly warns: an example proves a product *used* a pattern, not that it
  worked; preserve product names and canonical URLs; do not copy assets verbatim.

## Visible evidence — CollectUI

- "some mascot logos" (`https://x.com/ktnr23/status/2119836751770288537`): a set of
  blob-like characters with simple faces — flower, cat, ghost, cat-eared form — drawn
  as solid white silhouettes on black. Faces are two vertical eyes or closed happy
  eyes; no gradients or shading.
- "A clean black line icon set on white with playful rounded forms and lots of
  negative space" (`https://x.com/lancedraws/status/2067942563152060821`): thick,
  wobbly, hand-drawn outlines — a waving hand, four-petal flowers, tangled loops.
  The line weight is deliberately uneven and human, not geometric.
- "Catching Bugs Before you Ship" / "The AI Code Reviewer" (`https://x.com/shihaabbbb/status/2081365195684024601`):
  oversized serif headline, hand-drawn figure with binoculars, one flat dark-green
  shape and one flat orange shape; cream/white ground, minimal palette.
- Caption-level patterns (videos, described by their own publish captions):
  - "Your app needs a mascot and motion." — `https://x.com/Studiyoco/status/2006038546574954797`
  - "A playful interactive UI specimen featuring an animated square character and
    bold typography" — `https://x.com/KushnirUI/status/2081272391817134332`
  - "A colorful kinetic grid of rounded 3D icon tiles and smiley-like forms" —
    `https://x.com/Behance/status/2067985760968393191`
  - "An iPhone onboarding concept uses a liquid orb reveal to animate colorful
    profile bubbles" — `https://x.com/gelorria/status/2067201687228473516`
  - "playful interactions support attention" — `https://x.com/jaezun_/status/2100245826324816212`

## Visible evidence — Mobbin catalog metadata

Product names and screen labels below are what the catalog lists; UI tags are the
catalog's own annotations.

- **Duolingo** (Education): screens tagged `Illustration`, `Progress Indicator`,
  `Badge`, `Floating Action Button`, `Tab Bar`, `Bottom Sheet`, `Full-Screen Overlay`,
  `Carousel`, `Avatar`, `Status Dot`. Named screens include `Home`, `Learning Path`,
  `Learning Path Details`, `Achievement Progress`, `User Profile`, `Profile page`,
  `Activity List`, `Explore Homepage`, `Tutor List`, `Word Definition`.

  Observation: the game layer is made of *persistent* progress and character
  elements, not one-off decoration — progress and badges appear across home,
  profile, activity and lesson views.
- **Abode** (Lifestyle): `Egg Selection`, `Hatching Pet`, `Abode Avatar Selection`,
  `Abode Avatar Selection Two`, `Abode Theme Selection`, `Abode Theme Selection Two`,
  `Magnet Selection`, `Emoji Selection`, `Updated Dashboard`, `Leaderboard List`,
  `Invite Friends Page`, `Hatching Pet`, `Abode Welcome Page`. Tags include `Badge`,
  `Carousel`, `Tile`, `Chip`, `Bottom Sheet`, `Illustration`, `Full-Screen Overlay`,
  `Segmented Control`, `Color Picker`.

  Observation: identity and reward are *chosen* by the user (egg, pet, avatar, theme),
  and selection happens in a bottom sheet or full-screen overlay with a carousel.
- **HQ Trivia** (Entertainment): `Lives and Erasers`, `Coin Shop`, `Quiz Question Two`,
  `Game Rules Popup`, `Leaderboard`, `Home Screen`. Tags include `Progress Indicator`,
  `Tile`, `Full-Screen Overlay`, `Dialog`, `Card`, `Button`.

  Observation: game-state resources (lives, erasers, coins) are explicit, countable
  objects with their own surfaces, not abstract scores.
- **Deezer** (Entertainment): `Leaderboard`, `Quiz Question Two`, `Tile`,
  `Full-Screen Overlay`, `Avatar`, `Segmented Control`, `Empty State`.

  Observation: leaderboards and quiz tiles reuse the same card/tile language as the
  rest of the app; reward is another screen, not a different visual system.

## Inference (clearly not observed fact)

For Tankas, the references suggest a system with:

1. A **character/avatar layer** users can pick — not a single fixed illustrated mascot.
   Translate "egg/pet/avatar selection" into a *cleanup buddy* or *seedling* the user
   names/customises, shown on dashboard, profile and rewards.
2. **Progress as persistent game state**: visible level/tier, streak, points-to-next,
   and a progress bar on home, profile, leaderboard and report flows — following
   Duolingo's repeated progress tags rather than a single celebratory screen.
3. **Rewards as countable objects**: badges, points, "lives/energy" equivalents and a
   reward catalog, each with its own tile — following HQ Trivia and the wallet screens.
4. **Full-screen playful moments** reserved for onboarding, first report, and reward
   reveal; bottom sheets for selections and confirmations. Per the `animate` skill,
   only one delight moment per flow and nothing on repeated/typed actions.
5. **Hand-drawn line work + flat colour blocks + rounded 3D tiles** as the visual
   vocabulary, with short expressive display type and mono utility labels.
6. **Hard accessibility floor** from the earlier research: text labels on every
   coloured badge, 44px targets, 4.5:1 text contrast in both themes, reduced-motion
   path. "Playful" cannot be used as an excuse for unlabelled colour or tiny targets.

## Proposed direction: "Field Guide Arcade"

An environmental field guide that plays like a game: deep ink/forest ground, bright
game-state colours (amber, coral, sky, fern), hand-drawn outlines, flat sticker-like
characters, bold display type and mono field labels. Screens keep the backend's data
density but present it as quests, collectibles and levels.

Before any canvas work, this needs one decision: **use a generated SVG mascot/buddy
set** (Pencil `Generate("svg")`, budgeted as one reusable component) versus **no
mascot, only expressive line icons and coloured tiles**. The pencil skill says never
to hand-draw mascots out of paths, so a mascot must be generated, not drawn by hand.
