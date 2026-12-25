# Phase 09 frontend integration notes

The student portal calls the following API operations through the shared apiRequest client:

| Operation | Method | Route |
|---|---|---|
| Dashboard | GET | /student-exams |
| Start / resume | POST | /student-exams/sessions/:sessionId/start |
| Restore attempt | GET | /student-exams/attempts/:attemptId |
| Autosave answer | PUT | /student-exams/attempts/:attemptId/answers/:questionId |
| Submit | POST | /student-exams/attempts/:attemptId/submit |

Answer values are stored as structured objects. Multiple choice answers use selectedOptionKeys; text responses use text. The portal debounces each question independently and flushes pending answers before submission.

The countdown uses expiresAt and serverTime returned by the API to estimate server clock offset. It is a display aid only; the API enforces the deadline on every read/write.

A refresh on an attempt URL restores server-persisted answers. The dashboard also lists active attempts with a direct continuation action.

The UI deliberately does not calculate marks or show answer keys. Marking and result publication are separate capabilities.