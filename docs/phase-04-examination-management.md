# EXAMZ.LK Phase 04 — Examination Management UI

Status: Planned / implementation kickoff
Target: `dev`
Feature branch: `phase-04/examination-management`
Depends on: Phase 03 Academic Structure (PR #6) and Phase 04 backend API contract.

## Goal
Deliver the tenant-aware examination management experience for administrators and authorized staff.

## Screens
1. Examination list: search, status/year filters, optional pagination, create action.
2. Create/edit flow: title, type, academic year/term, description.
3. Configuration: choose subjects; configure maximum/pass marks and duration; choose target classes.
4. Timetable: create/edit/cancel sessions; date, start/end time and venue.
5. Examination details: overview, subject configuration, target classes and scheduled sessions.

## API integration
- Typed examination API client and request/response types.
- React Query for server state, cache invalidation and mutations.
- React Hook Form + Zod for form validation, consistent with existing app conventions.
- Reuse the shared API client and workspace/permission context.
- Never put tenant identifiers supplied by the browser in place of server-derived workspace scope.

## UX requirements
- Permission-aware navigation and actions.
- Responsive layouts for low-spec laptops and mobile devices.
- Loading skeletons, empty states, actionable errors and mutation feedback.
- Search/filter state reflected consistently in the list.
- Confirmation before archive/cancel operations.
- Avoid loading an unbounded dataset; use server pagination when supported.

## Delivery sequence
- Commit 1: typed examination API contracts and client.
- Commit 2: examination list and filters.
- Commit 3: create/edit form.
- Commit 4: subject and class configuration.
- Commit 5: timetable/session editor.
- Commit 6: examination details page.
- Commit 7: routes and navigation integration.
- Commit 8: permission gates and responsive styles.
- Commit 9: tests, docs and CI validation.

## Acceptance criteria
- Authorized users can create, configure, view and update examinations.
- Unauthorized users cannot see or invoke manage actions.
- UI prevents invalid marks and time ranges before submission.
- Every operation handles loading, empty, success and API error states.
- List views avoid unbounded requests.
- Unit/component tests, lint and production build pass.

## Dependency / release
Backend API contract and migration must be reviewed alongside this UI. Open a PR targeting `dev`; do not merge automatically.
