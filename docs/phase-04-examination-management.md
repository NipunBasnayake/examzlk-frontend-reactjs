# EXAMZ.LK Phase 04 — Examination Management UI

Status: Implemented on `phase-04/examination-management`
Depends on: Phase 03 Academic Structure (PR #6) and Phase 04 backend API.

## Delivered frontend scope
- Typed examination API client using the shared authenticated workspace client.
- Examination directory with search, status display and expandable details.
- Create and edit examination metadata.
- Select target subjects and classes.
- Configure per-subject maximum marks, pass marks and duration.
- Schedule subject sessions with date/time and venue.
- View existing sessions and cancel scheduled sessions.
- Permission-aware actions using `examination.read` and `examination.manage`.
- Responsive layouts and loading, empty and error states.
- Component tests for directory empty state and required subject/class validation.

## Notes
- New subject configurations default to 100 maximum marks, 40 pass marks and 60 minutes; these values are editable before saving.
- Server requests use the existing workspace-aware API client; the browser does not supply tenant IDs.
- Student enrolment, paper authoring, attendance, marking and results remain out of scope.
- Run lint, production build and tests; review the current GitHub Actions run before merge.
