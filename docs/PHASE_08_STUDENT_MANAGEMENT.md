# Phase 08 — Student Management (Frontend)

This branch adds the first tenant-scoped student directory and class-enrolment workflow.

## Implemented screens

- `/students`: searchable and paginated student directory.
- Student profile creation from an existing active workspace membership assigned the `STUDENT` role.
- Optional date of birth and guardian contact details during profile creation.
- Class enrolment with academic-year validation.
- Class roster inspection from the selected class filter.
- Student profile archive action.
- Responsive table, empty, loading, error and permission-denied states.

## Workspace permissions

| Permission | Capability |
| --- | --- |
| `student.read` | View student directory and class rosters |
| `student.manage` | Create and archive student profiles |
| `enrollment.manage` | Enrol students into classes |

The navigation entry is hidden when `student.read` is not granted. The page independently checks permissions before rendering student data or mutation controls.

## Student creation sequence

1. Invite the person to the workspace with the `STUDENT` role.
2. The person accepts the invitation and becomes an active workspace member.
3. Use the accepted membership UUID and a unique student number to create the student profile.
4. Enrol the student into an active class for the applicable academic year.

The membership UUID is currently entered directly in the profile form. A searchable eligible-membership picker is a follow-up improvement; the backend does not expose an eligible-membership lookup endpoint in this increment.

## API integration

The page uses `src/services/api/students.ts` and the existing academic classes API. Requests are sent through the shared API client, which supplies the active workspace header and access-token/CSRF handling.

## Verification

Run:

```bash
npm ci
npm run lint
npm run test
npm run build
```

The page-level tests cover directory rendering and permission gating. Run the backend migration before using the page against a development database.
