# ERP UI rules

People use these screens all day to read numbers and avoid mistakes. Dense, calm and predictable beats
striking. Rules marked **(checked)** are what `ui-check.mjs` looks for; a reviewer judges the rest.

## Tokens, three tiers

| tier | example | who may use it |
|---|---|---|
| primitive | `--blue-600: #1d4ed8` | semantic tokens only |
| semantic | `--action: var(--blue-600)` | the UI layer and screens |
| component | `--button-bg: var(--action)` | that one component |

- Raw colours live in the token files and nowhere else **(checked)**. A dark theme remaps semantic tokens.
- Name a semantic token for its job (`--danger`), never its look (`--red`). Spacing and type sizes come
  from one short scale each; one font family, and icons from one pack **(checked)**.

## UI layer and screens

- The UI layer knows buttons, fields, tables and dialogs. Screens know invoices. `StatusBadge tone="warning"`
  belongs in the layer; `OverdueInvoiceBadge` belongs in a screen.
- No inline colours or pixel sizes **(checked)**. A computed value goes in through a `--variable`.

## Tables, money and dates

- Right-align amounts and quantities, header included, with `font-variant-numeric: tabular-nums`. Every
  amount in a column shows its currency's decimals; the currency sits in the header, or in the row if mixed.
- Never do money arithmetic in binary floating point in the browser. Show the server's totals.
- Show negatives one way everywhere, and never by colour alone. Empty is "–"; zero is a zero.
- Show dates in one unambiguous format (`26 Dec 2026`). A posting date is a date, with no time zone shift.
- Long lists page or virtualise on the server's order, keep the header in view, and keep filters, sorting
  and position when the user comes back from a record.

## Keyboard and accessibility, WCAG 2.2 AA

- Text contrast 4.5:1, or 3:1 for large text; 3:1 for control edges and the focus ring. Targets 24 by 24 px.
- Use the native element first: a real button, link, label, table. A clickable `div` needs a role, focus and
  keys, so do not write one **(checked)**. Every field has a label; every image has `alt` **(checked)**.
- A dialog takes focus, holds it, closes on Esc and gives focus back. Link an error to its field with
  `aria-describedby`; announce a saved or failed action with `role="status"` or `role="alert"`.

## Motion

- Motion explains a change; it never decorates. 300 ms at most, `ease-out`, on `transform` and `opacity`
  only: never `all`, never size, position or spacing **(checked)**. Colour may change with no transition.
- A `prefers-reduced-motion` rule covers whatever moves **(checked)**.
- Nothing delays typing, saving or moving between rows.

## Patterns that look generated

Do not ship: gradient text **(checked)**, glass blur, glowing shadows, cards inside cards, an icon above
every heading, giant hero numbers, a different corner radius per component, emoji as icons, centred data,
filler copy ("Unlock insights"), or invented sample figures on a real screen.
