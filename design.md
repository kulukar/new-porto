# S4Z Studio --- Design System

> Design direction and implementation rules for Antigravity. Version:
> 1.0\
> Brand: S4Z Studio\
> Primary use: Personal portfolio for UI/UX, product design, and
> frontend development.

------------------------------------------------------------------------

## 1. Product and visual direction

Build a distinctive, clean, editorial portfolio that presents S4Z as a
designer who understands both product experience and frontend
implementation.

### Design principles

1.  **Clean first, expressive second.** The layout, typography, and
    content must remain clear before decorative effects are added.
2.  **Brand color with restraint.** Electric blue is the recognizable
    signature, not a background for every section or component.
3.  **Typography creates hierarchy.** Use scale, weight, spacing, and
    composition instead of excessive cards, borders, gradients, or
    decoration.
4.  **Motion has a purpose.** Animation should communicate state,
    feedback, or navigation---not compete with the work.
5.  **Show the work.** Case studies and project visuals should receive
    more attention than ornamental UI.
6.  **Consistent, not generic.** Avoid default AI-generated portfolio
    patterns and repetitive card grids.

### Desired impression

-   Modern, confident, thoughtful, creative.
-   Minimal but not sterile.
-   Experimental in selected moments, not chaotic.
-   Professional enough for agency, product, and frontend roles.

Do not turn the site into an anime-themed interface just because Sakuga
VFX is available. Use it as a small interaction accent.

------------------------------------------------------------------------

## 2. Brand identity

### Logo

Use the supplied S4Z logo as the source of truth.

-   Preserve its proportions and geometry.
-   Do not recreate, distort, skew, or add effects to the logo.
-   Prefer the white logo on the brand blue background, or a blue logo
    on a light background if an approved asset exists.
-   Give the logo sufficient clear space.
-   Do not place the logo on a visually noisy surface.

### Color palette

The logo artwork uses a vivid electric blue. Use the following palette
as the initial design tokens; adjust only if a later approved brand
asset requires it.

  -----------------------------------------------------------------------
  Token                   Hex                     Usage
  ----------------------- ----------------------- -----------------------
  `brand-600`             `#1425E7`               Main brand blue,
                                                  primary CTA, selected
                                                  states

  `brand-700`             `#101EC2`               Hover/pressed brand
                                                  state

  `brand-100`             `#E9ECFF`               Soft blue surface

  `brand-50`              `#F5F6FF`               Very subtle blue tint

  `ink-950`               `#111318`               Main text

  `ink-700`               `#454955`               Secondary text

  `ink-500`               `#737987`               Muted text, metadata

  `line-200`              `#E7E9EF`               Borders and dividers

  `surface-0`             `#FFFFFF`               Main surface

  `surface-50`            `#F7F8FA`               Alternate section
                                                  background

  `surface-100`           `#F0F2F5`               Subtle filled controls

  `success-600`           `#16835D`               Success feedback

  `warning-600`           `#A96712`               Warning feedback

  `danger-600`            `#C43D4B`               Error/destructive
                                                  feedback
  -----------------------------------------------------------------------

### Color usage rules

-   Default page background: `surface-0`.
-   Alternate large sections may use `surface-50`.
-   Use `brand-600` for important actions, active navigation, links, and
    selected indicators.
-   Use `brand-50` or `brand-100` for restrained highlights.
-   Avoid large electric-blue panels unless the section is intentionally
    a brand moment.
-   Avoid using blue for every icon, heading, border, and badge.
-   Do not use gradients as a default decoration.
-   Maintain WCAG AA contrast for text and controls. Do not use white
    text on pale blue surfaces.

### Suggested CSS tokens

``` css
:root {
  color-scheme: light;

  --color-brand-50: #F5F6FF;
  --color-brand-100: #E9ECFF;
  --color-brand-600: #1425E7;
  --color-brand-700: #101EC2;

  --color-ink-950: #111318;
  --color-ink-700: #454955;
  --color-ink-500: #737987;

  --color-line-200: #E7E9EF;
  --color-surface-0: #FFFFFF;
  --color-surface-50: #F7F8FA;
  --color-surface-100: #F0F2F5;

  --color-success-600: #16835D;
  --color-warning-600: #A96712;
  --color-danger-600: #C43D4B;
}
```

------------------------------------------------------------------------

## 3. Typography

### Font family

Use **Geist** as the primary UI typeface.

-   Geist: body copy, buttons, labels, metadata, project
    information.
-   Geist Display (if available): large clean headings.
-   Vois Rainy: optional decorative display accent only. It is not a UI
    font and must never be used for paragraphs, navigation, buttons, or
    long-form case study content.

-   Caveat Brush: hero headline, the Selected Work, How I Work and
    Playground headings, and project and concept titles, on the home
    page, and the headings and project titles on the Work page. Its
    softer brush stroke suits the painted meadow.

Do not introduce additional font families without a clear reason.

The About page uses Caveat Brush for its headings and company names, in the same
painted meadow.

Case study pages use Caveat Brush for headings, picture captions, and the planks
of the bridge. Body text stays in Geist.

### Type scale

Use a responsive type scale. These values are starting points, not rigid
pixel-perfect requirements.

  Style           Desktop     Mobile     Weight Usage
  ------------ ---------- ---------- ---------- --------------------------
  Display        72--96px   44--60px   600--700 Hero headline
  H1             56--64px   40--48px        600 Main page heading
  H2             40--48px   32--36px        600 Section heading
  H3             28--32px   24--28px        600 Project/section title
  H4             20--24px   20--22px        600 Card or subsection title
  Body large     18--20px   17--18px        400 Intro and lead text
  Body               16px       16px        400 Main content
  Small              14px       14px   400--500 Supporting copy
  Caption            12px       12px        500 Metadata and labels

### Typography rules

-   Use a comfortable line-height: 1.1--1.2 for display headings,
    1.4--1.6 for body text.
-   Keep paragraphs at a readable line length, ideally around 55--75
    characters.
-   Use medium or semibold weights for emphasis instead of making
    everything bold.
-   Avoid overly tight tracking in body text.
-   Use uppercase labels sparingly, with modest letter spacing.
-   Do not use Vois Rainy for essential information. If used, keep it to
    a short decorative word or phrase and pair it with Geist.

------------------------------------------------------------------------

## 4. Layout and spacing

### Grid

-   Desktop content max width: `1200px` to `1320px`.
-   Wide visual sections may extend beyond the content grid when
    intentional.
-   Desktop side padding: `48px` to `64px`.
-   Tablet side padding: `32px`.
-   Mobile side padding: `20px` to `24px`.
-   Use a consistent responsive grid; do not position every section
    independently.

### Spacing scale

Use a 4px base spacing system.

  Token          Value
  ------------ -------
  `space-1`        4px
  `space-2`        8px
  `space-3`       12px
  `space-4`       16px
  `space-5`       20px
  `space-6`       24px
  `space-8`       32px
  `space-10`      40px
  `space-12`      48px
  `space-16`      64px
  `space-20`      80px
  `space-24`      96px
  `space-32`     128px

Use generous vertical spacing between major sections. Avoid inconsistent
arbitrary margins.

### Responsive behavior

-   Design mobile layouts intentionally; do not merely shrink desktop
    layouts.
-   Collapse multi-column project layouts into a clear single-column
    flow.
-   Keep navigation usable with keyboard and touch.
-   Prevent horizontal overflow.
-   Scale display typography with `clamp()` where appropriate.
-   Keep interactive targets comfortably touchable (prefer at least
    44×44px).

------------------------------------------------------------------------

## 5. Shape, borders, and elevation

### Radius

  Token              Value Usage
  --------------- -------- -----------------------------
  `radius-sm`          6px Small controls, tags
  `radius-md`         10px Inputs, buttons
  `radius-lg`         16px Cards, media containers
  `radius-xl`         24px Featured project surfaces
  `radius-full`     9999px Pills and circular controls

Prefer restrained corner radii. Do not make every element a pill.

### Borders

-   Default border: `1px solid var(--color-line-200)`.
-   Use borders to establish structure, not to outline every element.
-   Avoid heavy black borders and excessive nested containers.

### Shadows

Use shadows sparingly. Most surfaces should be separated by spacing and
subtle borders.

``` css
--shadow-soft: 0 4px 16px rgb(17 19 24 / 5%);
--shadow-popover: 0 12px 32px rgb(17 19 24 / 10%);
```

Avoid strong glow, neon shadow, and glassmorphism as default styling.

------------------------------------------------------------------------

## 6. Components

Build reusable components with consistent variants and states. Prefer
the project's existing component system if one is already installed. Do
not add a second UI framework unnecessarily.

### Buttons

-   Primary: brand blue background, white text.
-   Secondary: white or transparent background with subtle border.
-   Tertiary/ghost: text-only for low-emphasis actions.
-   Destructive: danger color, only for destructive actions.
-   Include hover, focus-visible, active, disabled, and loading states.
-   Button labels should use clear action verbs.

### Links

-   Use ink color by default where appropriate.
-   Use brand blue for inline links and important navigation actions.
-   Add a clear hover and keyboard focus state.
-   Do not underline every navigation item by default.

### Inputs

-   White background, subtle neutral border, ink text.
-   Use a visible label; placeholder text is not a replacement for a
    label.
-   Provide helper text and clear error states.
-   Focus state: brand border or restrained focus ring.
-   Keep validation feedback concise and close to the field.

### Cards

-   Use cards when content is meaningfully grouped.
-   Prefer open layouts and image-led project previews over a page full
    of identical cards.
-   Keep card padding consistent.
-   Avoid unnecessary nested cards.

### Navigation

-   Keep navigation simple and predictable.
-   Use a restrained active indicator.
-   Do not add a sidebar to a personal portfolio unless the information
    architecture genuinely requires one.
-   On mobile, provide a clear and accessible menu interaction.

### Badges and metadata

-   Use small neutral labels for role, year, discipline, and project
    status.
-   Reserve brand color for selected or important labels.
-   Avoid colorful badge collections.

### Feedback and overlays

-   Toasts should be brief and non-blocking.
-   Tooltips should supplement---not replace---visible labels.
-   Dialogs must have clear dismissal, focus management, and keyboard
    behavior.

------------------------------------------------------------------------

## 7. Sakuga VFX integration

Repository: https://github.com/finktheartist/sakuga-vfx\
Live gallery: https://sakuga-vfx.vercel.app\
License: MIT

Sakuga VFX provides animated custom controls and visual feedback. Use
the actual component source and its documentation. Do not recreate the
effects from scratch if the repository component already provides the
required behavior.

### Integration strategy

1.  Inspect the repository and the README for the current installation
    instructions.
2.  Read the individual component README before using a component.
3.  Install only the components that are actually needed.
4.  Keep the original component behavior intact unless a change is
    required.
5.  Override the library's CSS variables at the application theme level.
6.  Test interactions, responsive behavior, keyboard usage, and
    reduced-motion behavior.
7.  If a component conflicts with the app's framework or accessibility
    requirements, use a native accessible component instead.

### Recommended usage

  -----------------------------------------------------------------------
  Component               Recommendation          Where to use
  ----------------------- ----------------------- -----------------------
  Button                  Selective               Main CTA or a playful
                                                  secondary action

  Toggle                  Optional                A non-critical
                                                  preference

  Checkbox                Optional                Small interactive
                                                  preference

  Radio                   Optional                Small selection
                                                  interaction

  Input                   Use cautiously          Only if its animation
                                                  does not distract while
                                                  typing

  Tabs                    Selective               Switching between a few
                                                  content views

  Slider                  Rare                    Only where a slider is
                                                  genuinely useful

  Progress                Selective               Loading or progress
                                                  feedback

  Rating                  Rare                    Only if the portfolio
                                                  has a real rating use
                                                  case

  Toast                   Selective               Successful copy or form
                                                  submission feedback

  Tooltip                 Optional                Supplementary
                                                  information
  -----------------------------------------------------------------------

Do not use every available component just to demonstrate the library.
Avoid using exaggerated effects for primary navigation, every form
field, or every repeated card.

### Theme the Sakuga VFX controls

The repository documents CSS variables with the `--sk-*` prefix,
including `--sk-ink`, `--sk-card`, `--sk-pri`, and `--sk-acc`. Override
the actual variables supported by the installed version. Verify names in
the source before adding additional overrides.

Suggested starting theme:

``` css
:root {
  --sk-ink: #111318;
  --sk-card: #FFFFFF;
  --sk-pri: #1425E7;
  --sk-acc: #1425E7;
}
```

If the installed component exposes additional surface, border, or effect
variables, map them to the S4Z neutral palette. Do not assume
undocumented variable names.

### Motion direction

-   Keep idle controls visually clean.
-   Use animation for meaningful feedback, not decoration without
    purpose.
-   Avoid stacking multiple large effects at the same time.
-   Respect `prefers-reduced-motion`.
-   Provide a usable fallback if animation fails.
-   Keep animation short and responsive.
-   Test overlays carefully: the repository notes that its shared
    effects canvas can render above sticky headers and modals.

### Browser and accessibility caution

The repository documents testing in headless Chromium, while Safari,
Firefox, real phones, and screen-reader behavior have not been verified.
Treat cross-browser and accessibility testing as required before
shipping. Prefer native semantic controls when reliability is more
important than the visual effect.

------------------------------------------------------------------------

## 8. Motion system

Use motion to clarify cause and effect.

  Interaction            Suggested duration Behavior
  -------------------- -------------------- -----------------------------
  Hover color                    120--180ms Subtle color transition
  Button press                   100--160ms Small press feedback
  Dropdown                       160--220ms Short fade/translate
  Modal                          180--240ms Fade and restrained scale
  Section reveal                 300--500ms Subtle opacity/position
  Sakuga interaction      Component-defined Keep only where appropriate

-   Prefer transform and opacity for performance.
-   Avoid long entrance animations that delay access to content.
-   Do not animate every section on scroll.
-   Do not use scroll hijacking.
-   Respect reduced motion preferences.

------------------------------------------------------------------------

## 9. Portfolio information architecture

Use a multi-page structure with a clear route to the work.

### Main navigation

-   Home
-   Work
-   About
-   Contact

Keep navigation labels short and consistent. A resume link may be added
as a secondary action if needed.

The menu is set in Caveat Brush. The bottom bar is a wooden sign on two
posts, in the same wood as the case study bridge, and a yellow clothespin
marks the current page. Resume in the navbar is a small plank of that wood.

### Home

Suggested sections:

1.  Hero: concise introduction, role, and one primary action.
2.  Selected work: strongest projects first.
3.  Capabilities: UI/UX, product design, and frontend development.
4.  Short introduction: a human summary, not a long biography.
5.  Contact CTA.

### Work

-   Present projects with strong visual previews.
-   Include role, discipline, and year as metadata.
-   Make project titles and previews navigable.
-   Avoid inventing outcomes, client names, metrics, or project details.
-   Use only verified project information.

### Case study

Use a consistent narrative:

1.  Overview
2.  Context and problem
3.  Role and responsibilities
4.  Process and exploration
5.  Key decisions
6.  Final solution
7.  Outcome and learnings

The page is a rope bridge over the painted meadow. The near bank holds the
problem, every key decision is a plank, and the far bank holds the result. The
character carries the planks on one shoulder, holds the handrail, and kneels
to lay one for each decision that is read. They are drawn from jointed parts of
the hero art, so they take real steps and the deck gives way under their
weight. Hands only hold what is there: with no planks left the arm comes down,
and on the far bank both arms hang loose. The wind rocks the bridge, and it
gets steadier with every plank. Every decision sits next to a picture from the real screens. Working material such as user
flows goes below the water, at the end.

Only publish metrics and results that can be substantiated. If a metric
is unavailable, explain the qualitative outcome or omit it.

### About

-   Short introduction.
-   Design and development approach.
-   Relevant experience and capabilities.
-   Tools and selected interests.
-   Resume link if available.

### Contact

-   Clear invitation to get in touch.
-   Working email or verified contact links only.
-   Clear success and error states for any contact form.

------------------------------------------------------------------------

## 10. Content and visual asset rules

-   Use real project screenshots and mockups wherever available.
-   Do not fabricate client logos, product screens, testimonials,
    metrics, or awards.
-   Use consistent image ratios within the same project collection.
-   Preserve image quality and avoid unnecessary decorative overlays.
-   Use descriptive alt text for meaningful images.
-   Keep captions short and informative.
-   Avoid generic stock photos as a substitute for actual work.

------------------------------------------------------------------------

## 11. Accessibility and quality requirements

-   Use semantic HTML landmarks and elements.
-   All interactive elements must work with keyboard input.
-   Provide visible `:focus-visible` styles.
-   Use accessible names for icon-only controls.
-   Maintain readable contrast.
-   Do not communicate state through color alone.
-   Respect `prefers-reduced-motion`.
-   Ensure forms have labels and useful validation messages.
-   Avoid layout shifts and horizontal overflow.
-   Check responsive layouts at mobile, tablet, and desktop widths.

------------------------------------------------------------------------

## 12. Antigravity implementation instructions

Treat this file as the design source of truth for all portfolio UI work.

### Before implementation

1.  Inspect the existing project structure, framework, installed
    dependencies, and current components.
2.  Identify the current routing and styling approach.
3.  Reuse existing dependencies and conventions where possible.
4.  Inspect the supplied S4Z logo asset and preserve it.
5.  Inspect the Sakuga VFX repository and its component-level
    documentation before installing or using any component.
6.  Do not replace the project's framework or restructure the
    application without a clear technical reason.

### While implementing

-   Follow the tokens and component rules in this document.
-   Create reusable components rather than duplicating markup and
    styles.
-   Keep design tokens centralized.
-   Use Geist as the main typeface.
-   Use the S4Z blue selectively.
-   Keep layouts spacious, clean, and content-led.
-   Use Sakuga VFX selectively and theme it to the S4Z palette.
-   Do not introduce arbitrary colors, fonts, shadows, gradients, or
    animation styles.
-   Do not invent portfolio content or project outcomes.
-   Do not add decorative elements that reduce readability.

### Before finishing

1.  Run the available lint, type-check, and build commands.
2.  Test all navigation and interactive controls.
3.  Check desktop, tablet, and mobile layouts.
4.  Check keyboard focus and reduced-motion behavior.
5.  Confirm that no horizontal overflow or broken images remain.
6.  Summarize what was implemented and list any remaining issues.

### Decision priority

When requirements conflict, follow this order:

1.  Accessibility and functional correctness.
2.  Content clarity and usability.
3.  Consistency with this design system.
4.  Brand expression.
5.  Decorative effects and experimentation.

------------------------------------------------------------------------

## 13. Non-goals

Do not:

-   Make the entire website electric blue.
-   Use Vois Rainy for body text or interface labels.
-   Turn every section into a card.
-   Add gradients, glassmorphism, glow, or blur by default.
-   Animate every element on scroll.
-   Use Sakuga VFX on every control.
-   Add a component library without checking existing dependencies.
-   Invent portfolio projects, metrics, testimonials, or client claims.
-   Sacrifice accessibility or performance for visual effects.

**The final result should feel like a considered independent designer's
portfolio: recognizable, calm, precise, and expressive in the right
moments.**
