# Auth Onboarding Page Overrides

> **PROJECT:** ResumeArchitect
> **Generated:** 2026-11-26 18:10:32
> **Page Type:** Authentication

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1200px (standard)
- **Layout:** Full-width sections, centered content
- **Sections:** Hero > Step 1 (problem) > Step 2 (solution) > Step 3 (action) > CTA progression

### Spacing Overrides

- No overrides — use Master spacing

### Typography Overrides

- No overrides — use Master typography

### Color Overrides

- **Strategy:** Step colors: 1 (Red/Problem), 2 (Orange/Process), 3 (Green/Solution). CTA: Brand color

### Component Overrides

- Avoid: Force linear unskippable tour
- Avoid: Block paste or require manual OTP transcription with no alternative
- Avoid: No feedback after submit

---

## Page-Specific Components

- No unique components for this page

---

## Recommendations

- Effects: Hard offset shadows (4px 4px 0px black), mechanical press active:translate, no smooth hover — instant 0ms transitions, dot grid pattern on sections, slide-over transitions
- Onboarding: Provide Skip and Back buttons
- Security / Accessibility: Allow password managers and paste; offer passkeys OAuth or another non-cognitive method
- Forms: Show loading then success/error state
- CTA Placement: Each step: mini-CTA. Final: main CTA
