# HookKeeper Design Direction

## 1. Quick review of the current landing page

What is already working:
- Clear problem space, webhook failures are painful and real.
- Pricing is aggressive and attractive for indie hackers.
- Visual tone is already close to dev-tool dark mode.
- Waitlist CTA appears early.

What is holding conversion back:
- Hero copy is clever, but not specific enough. "Your webhooks deserve a keeper" is memorable, but it does not immediately explain the value.
- Page order is too flat. Everything has similar visual weight, so the page feels longer than it is.
- ASCII art adds personality, but it weakens the premium signal on first impression.
- Social proof reads placeholder-like, which hurts trust.
- Pricing is strong, but the recommended plan is not anchored.
- Navigation CTA says "Dashboard" too early. For a pre-launch or landing experience, the primary action should stay focused on waitlist/demo intent.

---

## 2. Conversion copy recommendations

### Primary audience avatar
- Solo founder or tiny SaaS team
- Technical enough to understand webhooks
- Busy, cost-sensitive, shipping fast
- Main fear: silent failures that break customer flows and get discovered too late

### Awareness stage
- Problem-aware to solution-aware
- They know webhooks fail, but may still be using logs, hope, or manual checks

### Recommended hero copy

#### Option A, recommended
**Headline:** Catch broken webhooks before your customers do.

**Subheadline:** HookKeeper monitors your webhook endpoints, alerts you fast, and gives you the logs you need to fix issues in minutes.

**Primary CTA:** Join the waitlist
**Secondary CTA:** See pricing

Why this works:
- Starts with the pain, not the brand metaphor
- Clear outcome, clear user value
- Strong fit for indie hackers and small SaaS teams

#### Option B
**Headline:** Webhook monitoring for teams that ship fast.

**Subheadline:** Get instant alerts, retry visibility, and clean logs for every webhook that matters, without paying enterprise-tool prices.

**Primary CTA:** Get early access
**Secondary CTA:** View plans

#### Option C
**Headline:** Know the moment a webhook fails.

**Subheadline:** Simple webhook monitoring for indie hackers. Track endpoint health, debug failures, and stay ahead of broken integrations.

**Primary CTA:** Join waitlist
**Secondary CTA:** How it works

### Supporting microcopy
- Launch badge: `Early access opening soon`
- Email input placeholder: `Enter your work email`
- Waitlist success state: `You’re in. We’ll send early access as soon as spots open.`
- CTA reassurance under form: `No spam. One launch email, then product updates only.`

### Copy refinements by section

#### Problem section
Current issue: a little generic.

Recommended framing:
- Silent failures break customer workflows
- You usually find out too late
- Debugging takes longer than it should

#### Solution section
Recommended bullets:
- Monitor webhook health in real time
- Get alerts in Slack, Discord, or email
- Inspect payloads, responses, and retries in one place

#### How it works
Tighter labels:
1. `Create a monitored endpoint`
2. `Point your provider to HookKeeper`
3. `Get alerted and debug fast`

#### Features
Recommended feature hierarchy:
- Instant alerts
- Event logs and payload inspection
- Retry tracking and delivery history
- Lightweight setup
- Clean dashboard

Note: if automatic retries are not actually implemented yet, remove or soften that claim. Overpromising on landing pages kills trust.

#### Pricing copy
Section title:
- `Simple pricing for small teams`

Supporting line:
- `Start free. Upgrade only when your webhook traffic grows.`

Add a visual plan anchor:
- Mark `Pro` as `Most popular`
- Show one-line plan intent under each tier, for example:
  - Free: `For experiments`
  - Hobby: `For side projects`
  - Pro: `For growing SaaS`
  - Team: `For small teams`
  - Business: `For serious volume`

#### FAQ
Best FAQ additions:
- `Do I need to change my backend?`
- `Which alert channels are supported?`
- `Can I inspect payloads and response codes?`
- `Is this only for production?`

#### Social proof
Current testimonials feel fake. Better options:
- Replace with "Built for indie hackers and lean SaaS teams"
- Or use founder credibility, early beta count, or waitlist count once real
- Do not use fake-style handles if they are not real

---

## 3. Dark mode color palette

Goal: premium dev-tool feel, strong contrast, calm surfaces, clear alert states.

### Core palette
- Background primary: `#0B1020`
- Background elevated: `#11182D`
- Surface card: `#151D36`
- Surface hover: `#1A2442`
- Border subtle: `#24304F`
- Border strong: `#33446B`

### Text
- Text primary: `#F3F7FF`
- Text secondary: `#B6C2E0`
- Text muted: `#8191B5`
- Text disabled: `#5B6786`

### Brand / accent
- Primary brand: `#6D5EF8`
- Primary hover: `#5C4EF0`
- Primary soft: `#A79BFF`
- Accent cyan: `#38BDF8`

### Semantic states
- Success: `#22C55E`
- Success soft bg: `#0E2B1A`
- Warning: `#F59E0B`
- Warning soft bg: `#2A1D08`
- Error: `#F43F5E`
- Error soft bg: `#2D0E16`
- Info: `#38BDF8`
- Info soft bg: `#0B2230`

### Usage rules
- Keep one dominant accent, purple, for CTAs and active states.
- Use cyan only for supportive highlights, not competing CTAs.
- Reserve red for failures and destructive actions only.
- Maintain minimum 4.5:1 contrast for body text and 3:1 for large text/UI boundaries.

---

## 4. Mobile-first layout guidance

### Overall principle
This should feel like a fast, focused dev tool, not a generic startup template.

### Mobile structure, top to bottom
1. Sticky minimal nav
2. Hero with one core message
3. Waitlist form
4. Trust strip or product proof
5. Problem / solution cards
6. How it works
7. Core features
8. Pricing
9. FAQ
10. Final CTA
11. Footer

### Mobile-specific recommendations
- Reduce hero headline to 2 to 4 lines max on 390px width.
- Move the waitlist form directly under hero copy, before any decorative element.
- Replace ASCII art on mobile with a compact product-value card or mini event log mock.
- Stack pricing as cards, not a table, on screens below md.
- Keep section padding closer to `py-12` than `py-20` on mobile.
- Use one primary CTA per viewport chunk. Avoid repeated equal-weight buttons.
- Make tap targets at least 44x44px.
- Keep body copy around 16px on mobile for readability.

### Suggested hero layout on mobile
- Badge
- Headline
- Subheadline
- Email field + CTA button
- 2 to 3 short trust bullets
  - `Setup in minutes`
  - `Alerts in Slack, Discord, or email`
  - `Built for indie hackers`

---

## 5. Component hierarchy recommendations

### Landing page hierarchy

#### Level 1, immediate attention
- Hero headline
- Primary CTA
- Short supporting subheadline

#### Level 2, trust and clarity
- Product proof card or mini UI preview
- Problem / solution contrast
- How it works

#### Level 3, decision support
- Features
- Pricing
- FAQ

#### Level 4, footer and legal links
- Privacy
- Terms
- Contact

### Recommended component set for the page
- `HeroSection`
- `WaitlistForm`
- `TrustBar`
- `ProblemSolutionSplit`
- `HowItWorksSteps`
- `FeatureGrid`
- `PricingCards`
- `FaqAccordion`
- `FinalCtaSection`

### Important design system note
The page currently mixes custom one-off styling with reusable UI patterns. Move toward shared UI primitives for:
- buttons
- inputs
- cards
- accordion
- badges
- tables only where truly needed

That will make the product feel more coherent once dashboard and marketing site evolve together.

---

## 6. Accessibility notes, WCAG 2.1 AA

### Priority fixes
- Do not rely on color alone for status. Keep icon + text together for success, warning, and error states.
- Ensure all text on dark surfaces meets contrast ratio requirements.
- Add visible focus states on links, buttons, inputs, and accordion triggers.
- The current FAQ custom toggle should expose proper `aria-expanded`, `aria-controls`, and keyboard support if kept. Prefer the shared accordion primitive instead.
- Provide a proper label for the email field, even if visually hidden.
- Success and error messages from the waitlist form should use an `aria-live` region.
- If ASCII or product visuals are decorative, mark them as such so screen readers skip them.
- Table-based pricing must stay readable on mobile. Card layout is better for responsive accessibility.

### Typography and spacing
- Minimum 16px body text on mobile
- Comfortable line height, around 1.5 for paragraphs
- Avoid long center-aligned blocks beyond hero copy

### Motion
- Pulse and entrance animations should respect `prefers-reduced-motion`

---

## 7. UI component review, improvements for `/components/ui/`

### Overall
The UI layer is a solid start. Biggest issue is inconsistency, some components are token-based and reusable, others are hardcoded to HookKeeper dark styles. Pick one direction. I recommend token-first with brand overrides.

### `button.tsx`
What is good:
- Clean variant structure
- Proper Radix Slot support

Suggestions:
- Add a `brand` or `premium` variant for landing-page CTAs
- Add stronger focus-visible styling for dark mode
- Consider a `loading` pattern with spinner + disabled state consistency

### `input.tsx`
What is good:
- Simple and reusable

Suggestions:
- Add invalid state styles
- Add support for helper text/error text pairing
- Consider larger default height, 44px to 48px, for mobile comfort

### `card.tsx`
Suggestions:
- Add optional variants like `elevated`, `interactive`, `glass`, `pricing`
- Increase radius slightly for premium feel, 12 to 16px depending on use
- Support border emphasis for highlighted plans

### `accordion.tsx`
What is good:
- Better accessibility path than the custom FAQ component in `app/page.tsx`

Suggestions:
- Use this accordion for FAQ instead of custom local state component
- Remove underline on hover if the tone should feel more premium, use background or text-color shift instead
- Increase trigger padding on mobile

### `dialog.tsx`
Main concern:
- `props.title` is used directly on `DialogPrimitive.Content`, which is not standard typing and can create awkward API usage.
- The class combination has conflicting display rules, `hidden md:flex` plus `flex`, which is brittle.

Suggestions:
- Keep `DialogTitle` inside children instead of passing title through props
- Simplify responsive behavior with clearer sheet-vs-modal variants
- Add focus trap and close button label verification
- Add safe-area padding for mobile bottom sheets

### `toast.tsx`
Suggestions:
- Increase contrast for close icon and destructive variants on dark backgrounds
- Add semantic variants like `success`, `warning`, `info`
- Ensure swipe/animation still feels good with reduced motion

### `empty-state.tsx`
What is good:
- Practical product-focused presets

Suggestions:
- Add optional eyebrow/badge text
- Add optional secondary action
- Standardize icon container sizes and text widths
- Some descriptions could be shortened for tighter scanning

### `data-table.tsx`
What is good:
- Good mobile overflow handling
- Useful built-in pagination

Suggestions:
- Sortable headers should be real buttons for accessibility, not clickable `th`
- Add `aria-sort` on active sorted columns
- Add empty state and loading state hooks
- Pricing table on landing page should not reuse table on mobile, use cards instead

### Additional design-system recommendation
Create a shared style policy for:
- border radius scale
- spacing scale
- icon sizes
- semantic colors
- focus rings
- content density

That will tighten the product feel fast.

---

## 8. Recommended next design moves

### Highest impact, lowest effort
1. Replace hero copy with a pain-first value proposition
2. Remove or downgrade ASCII art in favor of a mini product preview
3. Convert FAQ to shared accordion component
4. Turn pricing table into cards on mobile and highlight `Pro`
5. Replace fake-feeling testimonials with real proof or neutral trust copy

### If you want the page to feel premium fast
- Add a compact dashboard mockup under hero
- Use softer borders and layered surfaces
- Tighten typography scale and spacing rhythm
- Reduce section count or merge weaker sections

Bottom line:
HookKeeper already has the right market angle. It now needs sharper messaging, stronger trust signals, and a more intentional mobile hierarchy so it feels like a real dev tool people can trust with production alerts.
