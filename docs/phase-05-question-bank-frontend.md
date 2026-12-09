# EXAMS.LK Phase 05 — Question Bank Frontend

Status: Implemented on `phase-05/question-bank`
Base: current `main` after Phase 03 and Phase 04 merges.

## Delivered
- Typed API client for questions, topics, review, answer access, duplicate, archive and JSON import/export.
- Question directory with search, subject/type/difficulty/status filters and server pagination.
- Question editor supporting MCQ single/multiple, true/false, short answer, structured and essay content.
- Structured Markdown-compatible JSON content with optional explanation and marking scheme.
- Subject topic hierarchy management.
- Reviewer queue with approve/reject decisions and comments.
- Permission-aware navigation and actions.
- JSON import/export controls, responsive layouts and component tests.

## Routes
- `/question-bank`
- `/question-topics`
- `/question-review`

## Editor representation
Question text is stored as editor-neutral JSON, for example `{ "format": "markdown", "text": "..." }`. The backend keeps answer keys and marking schemes in a separate protected endpoint. Rich WYSIWYG editing, KaTeX rendering and presigned object-storage uploads are intentionally integration follow-ups; no uninstalled packages or fake upload behavior are introduced.

## Import/export
- JSON import accepts an array of 1–100 question payloads.
- Import returns per-row success/failure information.
- JSON export downloads the current filtered question set; answer keys are excluded.

## Validation
Run `npm ci`, `npm run lint`, `npm run build` and `npm test -- --reporter=dot` in CI before merge.
