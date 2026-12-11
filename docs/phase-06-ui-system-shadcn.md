# EXAMS.LK Phase 06 — UI Foundation & shadcn/ui Finetuning

Target branch: `dev`
Implementation branch: `phase-06/ui-system-shadcn`
Baseline: latest synchronized `dev` / `main`.

## Current UI audit

- React 19, Vite 6, TypeScript 5.7 and Tailwind CSS 4 are present.
- `@tailwindcss/vite` is in devDependencies but is not registered in `vite.config.ts`.
- Existing UI primitives are concentrated in `src/components/ui.tsx`; the rest of the app relies on large handwritten CSS files.
- Lucide React and Sonner are already installed and can be retained.
- Dark mode exists but token usage and component consistency need consolidation.
- Existing question-bank components introduce additional one-off styles and dialog implementations.

## Design direction

Adopt the shadcn/ui component-authoring model: accessible, composable, locally owned components styled with Tailwind CSS 4 and CSS variables. shadcn/ui is a component registry/copy-in approach, not a single runtime component package. Reuse existing Lucide and Sonner packages. Avoid installing a parallel UI framework or shipping duplicate component systems.

## Workstreams

### A. Foundations
- Wire Tailwind CSS 4 through the Vite plugin and import pipeline.
- Define semantic light/dark CSS variables for background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input and ring.
- Establish typography, spacing, radii, shadows, focus and motion tokens.
- Add a documented component registry configuration and `cn` utility.

### B. Component system
- Rebuild Button, Input, Textarea, Select, Badge, Card, Separator, Skeleton, Table, Tabs, Dialog/AlertDialog and DropdownMenu patterns.
- Use native accessible primitives where they provide robust semantics; use Radix primitives only where the project explicitly adds and locks their dependencies.
- Consistent variants, disabled/loading states, keyboard operation and focus visibility.
- Migrate current shared UI exports without breaking existing page imports.

### C. Application shell and pages
- Refine responsive sidebar, topbar, breadcrumbs, workspace switcher and mobile navigation.
- Standardize page headers, cards, tables, empty/loading/error states, filters, pagination and destructive confirmations.
- Migrate Academic, Examination and Question Bank pages first; retain route behavior and API contracts.
- Remove duplicated one-off dialog and control styles as each page migrates.

### D. Accessibility and quality
- Keyboard navigation, focus management, labels, error announcements and contrast.
- Responsive checks at mobile, tablet and desktop widths.
- Visual regression/screenshot review and component tests.
- Keep bundle impact measured and avoid duplicate icon/component packages.

## Acceptance criteria
- Tailwind 4 plugin and tokens work in dev and production builds.
- Existing routes and API behavior remain unchanged.
- Shared components have consistent variants and accessible states.
- Academic, Examination and Question Bank screens use the shared system.
- Light and dark themes are both legible and complete.
- Lint, typecheck, unit tests and production build pass.

## Scope guardrails
This is a UI foundation and finetuning phase, not a feature redesign. Do not alter backend contracts, permissions, question workflows or business rules. Prefer incremental migrations over a risky rewrite.
