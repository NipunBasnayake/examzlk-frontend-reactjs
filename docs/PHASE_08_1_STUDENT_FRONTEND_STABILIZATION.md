# Phase 08.1 — Student Management Frontend Stabilization

## Changes
- Added a typed client for `GET /students/eligible-memberships`.
- Replaced manual membership UUID entry with a searchable accepted-student account selector.
- Added loading, empty and error feedback for eligible account lookup.
- Reset account-picker state when the create dialog closes.
- Ignore stale directory responses when search, filters, pagination or component lifecycle changes.
- Added API and page tests for membership lookup, selection, profile submission, permission gating, empty states and API failures.

## Integration contract
The account picker expects the backend to return eligible memberships for the active workspace. The backend filters to active memberships with an active STUDENT role and excludes memberships already linked to a student profile. The frontend submits the selected membership ID to the existing student creation endpoint.

## Manual acceptance checklist
- Open Students with `student.read` and `student.manage` permissions.
- Open Add student and confirm eligible accepted accounts load.
- Search by display name or email and select an account.
- Create a profile and verify the selected membership ID is submitted.
- Confirm empty and API-error messages are understandable.
- Change directory filters quickly and verify stale results do not overwrite the newest result.
- Open Students without `student.read` and confirm no directory API requests are made.

## Verification
Run `npm run lint`, `npm run test` and `npm run build`. The GitHub Actions result is the acceptance source of truth; do not mark the phase complete until all three pass.
