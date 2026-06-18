# Society Admin Panel — starter build

Vanilla HTML/CSS/JS, no build step. Open `index.html` directly in a browser,
or serve the folder with any static server.

## What's actually built

**Foundation layer is fully wired** — all 18 screens across its 3 modules,
real interactions, not just mockups:

- **Society & Units** — Society Profile (form), Tower/Block Management
  (table + add/edit/delete modals), Flat/Unit Catalogue (filterable table +
  modal), Ownership Records (table + transfer-ownership modal), Society
  Settings (form), Admin Role Assignment (table + assign modal)
- **Residents & Users** — Owner Profiles (table + detail drawer), Tenant
  Profiles (table + status toggle), Family Member Records (grouped cards),
  Vehicle Registry (table + approve/reject), KYC Approval Workflow
  (queue + approve/reject modal), Move-in/Move-out (stepper workflow)
- **Guards & Staff** — Guard Profiles (table + onboarding modal), Shift
  Roster (7-day grid), Clock-in/Clock-out Logs (filterable table), Domestic
  Staff Registry (table), Attendance Reports (KPI cards + bar chart),
  Agency Management (table + star ratings)

**The other 6 layers (Operational, Community, Finance, Intelligence,
System/Platform) are in the live navigation with real module/screen names
and the actual one-line spec from your module map** — they render as a
labelled scaffold screen rather than a blank page, so the full architecture
is navigable today even before each screen's logic is written.

**Role-based access is live.** Switch the "Viewing as" dropdown in the top
bar — Committee, Treasurer, Security Admin, Super Admin — and the sidebar
locks out layers that role doesn't own, matching the Treasurer→Finance,
Security-admin→Operational, Committee→Community, Super-admin→everything
mapping from your notes.

## File structure

```
index.html             — app shell (topbar, sidebar, content area)
css/tokens.css          — design tokens (colors, type, spacing)
css/components.css      — every component's styles (tables, modals, forms…)
js/components.js        — the UI library (DataTable, modal, drawer, toast,
                           form fields, KPI cards, stepper, bar chart…)
js/data.js               — LAYERS nav tree (all 7 layers, all ~24 modules)
                           + DB mock data for the Foundation layer
js/app.js                — router, sidebar builder, role scoping, and the
                           18 Foundation screen renderers
```

## How to build out the next layer

Every screen, regardless of layer, is one of five shapes — and the
component library already has all five:

1. **List + CRUD** (Tower Management, Guard Profiles) → `new UI.DataTable(...)`
   with `rowActions` opening `UI.modal(...)` with a form.
2. **Approval queue** (KYC, Vehicle Registry) → `DataTable` with conditional
   `rowActions` per row status (`Approve` / `Reject` buttons that mutate the
   row and call `table.setRows(...)`).
3. **Record + detail drawer** (Owner Profiles) → `DataTable` row action opens
   `UI.drawer(...)`.
4. **Dashboard** (Attendance Reports) → `UI.kpi(...)` cards + `UI.barChart(...)`.
5. **Workflow / stepper** (Move-in/Move-out) → `UI.stepper(steps, currentIndex)`
   inside a modal, with an "Advance stage" button.

To build a real screen for, say, Visitor Management's "Pre-approval Review":

1. Add mock rows to `DB` in `data.js` (e.g. `DB.preApprovals = [...]`).
2. Add a renderer in `app.js`:
   ```js
   SCREEN_RENDERERS['pre-approval'] = (body, actions) => {
     const wrap = UI.el('div'); body.appendChild(wrap);
     new UI.DataTable(wrap, {
       columns: [ /* ... */ ],
       rows: DB.preApprovals,
       rowActions: (row) => [{ label: 'Cancel', onClick: (r) => { /* ... */ } }]
     });
   };
   ```
3. Nothing else changes — the router in `app.js` already calls
   `SCREEN_RENDERERS[screenId]` if it exists, and falls back to the labelled
   scaffold if it doesn't. Sidebar, breadcrumbs, tabs, and role-locking are
   automatic for every screen already listed in `data.js`.

## Design notes

Palette and type choices live in `css/tokens.css` with the reasoning in its
header comment — paper-and-ledger tones, Space Grotesk for headings, IBM
Plex Mono for every ID/date/amount (the "stamped register entry" detail),
and each of the 7 layers carrying its own accent color from sidebar through
to screen tags, so "which layer am I in" is always visible.
