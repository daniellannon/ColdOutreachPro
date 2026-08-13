# Stewart's — Lawn + Pest "Bundle & Save" campaign

Reworked from Phil's feedback on the original bundle copy.

## What changed and why

| Original problem (Phil) | Fix in this version |
|---|---|
| Two different discount percentages — confusing | One offer: a single **bundled rate**. No percentages at all. |
| A daunting full-year **cost** figure | Removed. The only annual number shown is annual **savings** ($180/yr), framed as money kept. |
| Math buried in prose | Math is the hero — an itemized offer block: separate prices → bundled rate → what you save. |
| Unclear "why bundle" | Leads on the category-standard "bundle & save" mental model customers already expect (insurance, cable, etc.). |

The design treatment of the math is the point: strike-through "separately" price, a
highlighted bundled row, and a savings pill in per-month-first, annual-second order.

## Token map (swap before sending)

Worked example is hard-coded so the layout reads on review. Replace with real Stewart's pricing:

| Token | Meaning | Example |
|---|---|---|
| First name | Recipient | Phil |
| Lawn price | Current lawn plan $/mo | $55 |
| Pest price | Bug Barrier alone $/mo | $45 |
| Separate price | Lawn + Pest | $100 |
| Bundle price | Bundled $/mo | $85 |
| Save/mo | Separate − Bundle | $15 |
| Save/yr | Save/mo × 12 | $180 |
| Phone | Call line | (801) 226-2261 |

Keep it a clean round monthly delta so the annual savings lands without looking engineered.

## File

- `stewarts-bundle-email.html` — production, email-safe (table layout, inline styles, no external assets). Paste-ready for GHL.
