# Phase 03 frontend — Academic Structure

## Screens
- Subjects: searchable active subject directory, create, edit, and archive.
- Classes: searchable class directory, grade/year metadata, multi-subject assignment, edit, and archive.

## Integration
The screens use the authenticated API client, which attaches the active access token and workspace ID. All API calls are typed. Loading, empty, and failure states are presented without replacing failed requests with fixture data.

## UX and accessibility
- Forms use native labels, required constraints, descriptive placeholders, and modal dialog semantics.
- Archive actions require confirmation.
- Class subject selection uses native checkboxes.
- Tables scroll within the existing responsive table wrapper.

## Navigation
Subjects and Classes are enabled in the Academic Management sidebar and no longer show the Phase 03 placeholder state.
