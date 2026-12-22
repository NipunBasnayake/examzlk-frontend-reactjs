# Phase 09 — Student Examination Portal

## Student experience

The workspace navigation includes My examinations. The dashboard shows scheduled sessions for the signed-in student's active enrolments, subject, date, paper duration, question count, and readiness. Students can start an eligible session or resume an existing in-progress attempt.

The examination workspace provides question navigation, answer controls, answered-state indicators, an autosave status, and a countdown synchronized to the server deadline. Refreshing the page reloads the server-side attempt and saved answers.

## API integration

The client module in src/services/api/studentExams.ts uses the shared API client, so access-token refresh, CSRF protection, credentials, and the selected workspace header remain consistent with other modules.

## Reliability

Answers are debounced per question. Pending edits are flushed before submission, so a fast submit does not overtake the autosave queue. Failed saves are shown beside the active question and can be retried by editing the answer again. The server remains authoritative for expiry and submission.

## Routes

- /student-exams — dashboard and active-attempt recovery links.
- /student-exams/:attemptId — attempt workspace.

## Release boundary

The portal supports saved attempts and finalization. It does not yet display grades, publish results, provide proctoring, or support invigilator controls.